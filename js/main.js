// js/main.js: starts the game after every file has loaded (new files go before this one)
requestAnimationFrame(loop);
if(!LS.get('vc_help'))showHelp();
