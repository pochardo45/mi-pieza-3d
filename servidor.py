import http.server, functools, os, webbrowser
carpeta = os.path.dirname(os.path.abspath(__file__))
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=carpeta)
servidor = http.server.ThreadingHTTPServer(("127.0.0.1", 8000), handler)
webbrowser.open("http://127.0.0.1:8000")
print("Juego en http://127.0.0.1:8000  (Ctrl+C para salir)")
servidor.serve_forever()
