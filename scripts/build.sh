#! /usr/bin/env node

const { spawn } = require('child_process');

if (process.env.JS_BUILD) {
    spawn('npm', ['run', 'build:jd'], {
        stdio: 'inherit'
    });
} else {
    spawn('npm', ['run', 'build'], {
        stdio: 'inherit'
    });
}