from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
class Handler(SimpleHTTPRequestHandler):
 def do_GET(self):
  if self.path.endswith('/index.html'):
   self.send_response(301);self.send_header('Location',self.path[:-10]);self.end_headers()
  else:super().do_GET()
ThreadingHTTPServer(('127.0.0.1',8101),Handler).serve_forever()
