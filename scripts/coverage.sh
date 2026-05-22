#!/bin/bash
scriptsDir=$(dirname $BASH_SOURCE)
node ${scriptsDir%%/}/"../node_modules/.pnpm/@ctrip+node-vampire-vi-plugin@1.0.30/node_modules/@ctrip/node-vampire-vi-plugin/libs/scripts/scriptCommand" codeCoverage $*