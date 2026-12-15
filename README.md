# OneSpace for Nextcloud

Bee Flow's development preview for Nextcloud 35. Open **OneSpace** from the app menu to access Files and Dashboard. Only apps enabled for the current user appear. No external service, database migration or frontend build is required.

## Try it on a development server

From the Nextcloud installation directory, with write access to custom_apps:

```sh
git clone https://github.com/Bee-Flow/nextcloud-onespace.git custom_apps/onespace
sudo -u www-data php occ app:enable onespace
```

Sign in as a regular user and open the OneSpace menu item. Verify that the shortcuts work. Disable Dashboard on the test instance and reload OneSpace to check that its link disappears.

## App Store

The technical ID and installation directory are both `onespace`. This preview is unsigned. [Submit for review](https://apps.nextcloud.com/developer/apps/submit) using the existing CSR. Keep the corresponding private key outside this repository and the web root. After approval, follow the [registration and release instructions](https://nextcloudappstore.readthedocs.io/en/latest/developer.html#registering-an-app). Registration and release are separate steps.

## License

Copyright 2026 Bee Flow B.V. Licensed under [AGPL-3.0-or-later](LICENSE).
