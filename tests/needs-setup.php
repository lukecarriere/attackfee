<?php
// Shared with tests/needs-setup.ts. A PHP runner that loads the library exits 0
// with this reason when composer has not installed it, so `npm test` can finish.
// The skip is also printed on stdout (SKIP, and a summary when $label is set) so
// a harness that only reads stdout can see that the cases did not run.
declare(strict_types=1);

function attackfee_skip_without_autoload(?string $label = null): void
{
    $autoload = dirname(__DIR__) . '/packages/server-php/vendor/autoload.php';
    if (is_file($autoload)) return;
    $reason = 'packages/server-php/vendor/autoload.php is missing. Run npm run setup.';
    fwrite(STDERR, $reason . "\n");
    echo 'SKIP ' . $reason . "\n";
    if ($label !== null) echo "\nPHP " . PHP_VERSION . " $label: 0 passed, 0 failed, 1 skipped\n";
    exit(0);
}

function attackfee_autoload_or_skip(): void
{
    attackfee_skip_without_autoload();
    require dirname(__DIR__) . '/packages/server-php/vendor/autoload.php';
}
