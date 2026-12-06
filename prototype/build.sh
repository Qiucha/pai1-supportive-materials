#!/bin/sh
# PROTOTYPE: inline shared/site.css into one self-contained page.
cd "$(dirname "$0")"
python3 -c "import sys;s=open('beginner-resources.src.html').read();print(s.replace('/*SITECSS*/',open('../shared/site.css').read()),end='')" > beginner-resources.html
