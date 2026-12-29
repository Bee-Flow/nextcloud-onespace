<?php
declare(strict_types=1);
// SPDX-License-Identifier: AGPL-3.0-or-later
namespace OCA\OneSpace\Mail\Service\Search;

use OCA\OneSpace\Mail\Service\MailAccess;
use OCP\App\IAppManager;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\IUserManager;

final class Scope {
	public function __construct(private IAppManager $apps, private IConfig $config, private IUserManager $users, private IDBConnection $db) {}

	public function configured(): bool {
		return $this->config->getSystemValueBool('onespace.mail.search.enabled', false)
			&& $this->config->getSystemValueBool('onespace.mail.search.encrypted_storage', false)
			&& $this->config->getSystemValueBool('filelocking.enabled', true)
			&& $this->apps->isEnabledForAnyone('mail')
			&& $this->apps->getAppVersion('mail') === '6.0.0'
			&& in_array($this->db->getDatabaseProvider(), ['postgres','mysql','sqlite'], true);
	}

	public function allowed(string $uid): bool {
		return MailAccess::mayProcess($this->apps, $this->users->get($uid));
	}

	// Always join current Mail records. A stale document cannot grant access.
	public const SOURCE = ' FROM *PREFIX*mail_messages m
		JOIN *PREFIX*mail_mailboxes b ON b.id=m.mailbox_id
		JOIN *PREFIX*mail_accounts a ON a.id=b.account_id ';
	public const MATCH = ' d.message_id=m.id AND d.mailbox_id=b.id AND d.account_id=a.id
		AND d.owner_uid=a.user_id AND d.mail_uid=m.uid ';
	public const VISIBLE = " m.flag_deleted IS NOT TRUE AND m.encrypted IS NOT TRUE AND b.selectable IS NOT FALSE
		AND (b.my_acls LIKE '%r%' OR (b.my_acls IS NULL AND b.shared IS NOT TRUE))
		AND b.sync_new_token IS NOT NULL AND b.sync_changed_token IS NOT NULL AND b.sync_vanished_token IS NOT NULL
		AND a.protocol='imap' ";
	public const ACCESS = ' (a.user_id=? OR EXISTS (SELECT 1 FROM *PREFIX*mail_delegations g WHERE g.account_id=a.id AND g.user_id=?)) ';
	public const TEXT = "d.sender_txt || ' ' || d.to_txt || ' ' || d.cc_txt || ' ' || d.subject_txt || ' ' || d.files_txt || ' ' || d.body_txt";

	// Keep the generated tsvector below PostgreSQL's 1 MiB limit even
	// with many distinct short words. Long documents use a literal match.
	public const FTS_LIMIT = 96000;

	public static function fold(string $text): string {
		$text = mb_strtolower(str_replace("\0", '', mb_scrub($text, 'UTF-8')), 'UTF-8');
		$text = \Normalizer::normalize($text, \Normalizer::FORM_D) ?: $text;
		return trim(preg_replace(['/\p{Mn}+/u', '/\s+/u'], ['', ' '], $text) ?? '');
	}

	public function prepare(): string {
		if ($this->db->getDatabaseProvider() !== 'postgres') {
			return 'portable';
		}
		$text = str_replace('d.', '', self::TEXT);
		if ($this->db->executeQuery("SELECT 1 FROM pg_extension WHERE extname='pg_trgm'")->fetchOne()) {
			$this->db->executeStatement("CREATE INDEX IF NOT EXISTS *PREFIX*osm_parts ON *PREFIX*osm_search USING gin (($text) gin_trgm_ops)");
			return 'trigram';
		}
		$limit = self::FTS_LIMIT;
		$this->db->executeStatement("CREATE INDEX IF NOT EXISTS *PREFIX*osm_words ON *PREFIX*osm_search
			USING gin ((CASE WHEN octet_length($text)<=$limit THEN to_tsvector('simple', $text) END))");
		$this->db->executeStatement("CREATE INDEX IF NOT EXISTS *PREFIX*osm_long ON *PREFIX*osm_search
			(message_id) WHERE octet_length($text)>$limit");
		return 'fts';
	}
}
