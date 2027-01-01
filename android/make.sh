#!/bin/bash
set -eu
mkdir -p assets
cp "$1" assets/index.html
gradle assembleRelease
