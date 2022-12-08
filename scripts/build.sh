#! /usr/bin/env node

const { spawn } = require('child_process')

console.log('Building JS...', process.env.JS_BUILD)
if (process.env.JS_BUILD) {
  console.log('Building JS...', process.env.JS_BUILD)
  spawn('npm', ['run', 'build:sc'], {
    stdio: 'inherit',
  })
} else {
  spawn('npm', ['run', 'build'], {
    stdio: 'inherit',
  })
}
