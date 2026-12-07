<?php
// Shared with tests/needs-setup.ts. A PHP runner that loads the library exits 0
// with this reason when composer has not installed it, so `npm test` can finish.
declare(strict_types=1);

function attackfee_autoload_or_skip(): void
{
    $autoload = dirname(__DIR__) . '/packages/server-php/vendor/autoload.php';
    if (is_file($autoload)) {
        require $autoload;
        return;
    }
    fwrite(STDERR, "packages/server-php/vendor/autoload.php is missing. Run npm run setup.\n");
    exit(0);
}
