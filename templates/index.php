<?php
declare(strict_types=1);
// SPDX-FileCopyrightText: 2026 Bee Flow B.V.
// SPDX-License-Identifier: AGPL-3.0-or-later

style('onespace', 'main');
?>
<div id="onespace-home">
    <h1>OneSpace</h1>
    <nav aria-label="<?php p($l->t('Shortcuts')); ?>">
        <?php foreach ($_['links'] as $id => $url): ?>
            <a href="<?php p($url); ?>"><?php p($id === 'files' ? $l->t('Files') : $l->t('Dashboard')); ?></a>
        <?php endforeach; ?>
    </nav>
    <?php if (!$_['links']): ?>
        <p><?php p($l->t('No shortcuts available.')); ?></p>
    <?php endif; ?>
</div>
