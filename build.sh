node_modules/.bin/esbuild main.js --bundle --minify --outfile=out.js && (cat index out.js; echo '</script><!--'; cat node_modules/three/LICENSE OFL.txt;echo '-->') >Meowcha-Cat-Cafe-Rush.html
