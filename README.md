# Assignment 8 – Study Programme Info Server

A small Node.js + Express 5 server with text, JSON, redirect and error routes,
a static front-end page, and request-logging middleware.

## How to install and run

```bash
git clone https://github.com/madinehz/assignment8.git
cd assignment8
npm install
npm start        # normal run
npm run dev      # auto-restart on file changes (node --watch)
```

The server runs on `http://localhost:3000` by default.
To use a different port: `PORT=4000 npm start` (PowerShell: `$env:PORT=4000; npm start`).

## File organization

```
assignment8/
├─ public/
│   ├─ index.html   – the page with one button per API route
│   ├─ styles.css   – page styles
│   └─ app.js       – fetch() logic, shows status code and body
├─ server.js        – Express app, middleware, routes, 404 fallback
├─ package.json     – "type": "module", start/dev scripts, express dependency
├─ package-lock.json
├─ .gitignore       – excludes node_modules/ and .env
└─ README.md
```

## Routes

| Method | Path | Response |
|---|---|---|
| GET | `/` | `public/index.html` |
| GET | `/hello` | Plain text greeting |
| GET | `/robots.txt` | Plain text robots file |
| GET | `/old-page` | 302 redirect to `/hello` |
| GET | `/api/courses` | JSON array of 3 courses |
| GET | `/api/status` | JSON `{ status, nodeVersion, uptimeSeconds }` |
| GET | `/api/headers` | JSON with the request's User-Agent and Accept headers |
| POST | `/api/subscribe` | 201 + `{ "subscribed": true }` |
| GET | `/api/admin` | 403 + `{ "error": "Forbidden" }` |
| GET | `/api/stats` | JSON `{ "requestsServed": <number> }` |
| any | anything else | 404 – JSON for `/api/...`, plain text otherwise |

## Middleware order and counting rules

Order in server.js: `logger` → `counter` → `express.static` → routes → 404 fallback.

- The logger and counter are registered first so that **every** request is logged and counted,
  no matter which handler answers it.
- Because the counter runs before `express.static` and before the 404 fallback,
  **static files (index.html, styles.css, app.js, favicon.ico) and 404 responses are counted too**.
  The request to `/api/stats` itself is also counted, so the number it returns includes that request.
- I chose this because the goal is to count all requests the server received, not only successful API calls.
- Both middleware functions call `next()` so the request continues to the next handler.

## curl evidence

### 1. Successful JSON response – GET /api/courses
```
$ curl --include http://localhost:3000/api/courses
HTTP/1.1 200 OK
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 167
ETag: W/"a7-LumsMjPs0ZJmshZjXvDRLHDuSKg"
Date: Mon, 30 Nov 2026 17:55:09 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"id":1,"title":"Introduction to Web Programming","credits":6},{"id":2,"title":"Database Management","credits":5},{"id":3,"title":"Software Engineering","credits":5}]
```

### 2. 201 response – POST /api/subscribe
```
$ curl --include -X POST http://localhost:3000/api/subscribe
HTTP/1.1 201 Created
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 19
ETag: W/"13-oWAPIqDXuocNexKhPYW9ayyk98c"
Date: Mon, 30 Nov 2026 17:55:21 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"subscribed":true}
```

### 3. 403 response – GET /api/admin
```
$ curl --include http://localhost:3000/api/admin
HTTP/1.1 403 Forbidden
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-TLNzmZqKxaTuFdX/dVWWPBu44/c"
Date: Mon, 30 Nov 2026 17:55:34 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Forbidden"}
```

### 4. Redirect – GET /old-page
```
$ curl --include http://localhost:3000/old-page
HTTP/1.1 302 Found
X-Powered-By: Express
Location: /hello
Vary: Accept
Content-Type: text/plain; charset=utf-8
Content-Length: 28
Date: Mon, 30 Nov 2026 17:55:51 GMT
Connection: keep-alive
Keep-Alive: timeout=5

Found. Redirecting to /hello
```

### 5. 404 on an /api path – GET /api/nothing
```
$ curl --include http://localhost:3000/api/nothing
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-bm7tJgu8FHlq5QU+Y6gDxOGPfRc"
Date: Mon, 30 Nov 2026 17:56:08 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Not found"}
```

### 6. 404 on a non-API path – GET /nothing
```
$ curl --include http://localhost:3000/nothing
HTTP/1.1 404 Not Found
X-Powered-By: Express
Content-Type: text/plain; charset=utf-8
Content-Length: 20
ETag: W/"14-uqvetqrE8oeY4r2Xn8/CTahXnYE"
Date: Mon, 30 Nov 2026 17:56:21 GMT
Connection: keep-alive
Keep-Alive: timeout=5

404 - Page not found
```

## Reasoning questions

**1. Route order.**
I moved the 404 fallback to the top of server.js, before the middleware and routes.
After that, every request returned 404 – even `/`, `/hello` and `/api/courses` – and the logger printed nothing.
This happens because Express runs middleware and routes in the order they are registered.
The fallback has no path, so it matches every request and ends it before any real route can run.

**2. Middleware.**
I removed `next()` from the logger. The server still printed the log line for each request,
but the browser kept loading and never got a response.
Without `next()`, Express never moves on to the next middleware or route, so no response is sent
and the request just hangs until it times out.

**3. Status codes.**
`201 Created` tells the client that a new resource (the subscription) was created, which is more precise than a general `200 OK`.
A missing page must return 404 because programs (browsers, search engines, `fetch` with `response.ok`) read the status code,
not the text. A 200 with an error message would make them think the request succeeded.

**4. Configuration.**
Hosting platforms (like Render) choose the port and give it to the app through the `PORT` environment variable.
Reading `process.env.PORT` also lets me run the server on another port when 3000 is already used by another project,
without changing the code. 3000 is only the fallback for local development.

**5. Dependencies.**
`node_modules` is very large, can contain platform-specific files, and can be rebuilt exactly from `package.json` and `package-lock.json`.
After cloning, a teammate must run `npm install` to download the dependencies, and then `npm start` (or `npm run dev`) to start the server.

**6. Same origin.**
If the page is opened directly from disk (`file:///...`), its origin is the file system, not the server.
Then a relative URL like `/api/courses` points to a file path instead of `http://localhost:3000/api/courses`, so the fetch fails.
Browsers also block such requests between different origins for security. This restriction is called the **Same-Origin Policy** (CORS is the mechanism for allowing exceptions).

## Self-study notes

- **process.version / process.uptime()** – From the Node.js `process` docs: `process.version` returns
  the running Node version as a string, and `process.uptime()` returns how many seconds the process
  has been running. I used them in `/api/status`.
- **res.type()** – From the Express docs: `res.type('text/plain')` sets the Content-Type header.
  Without it, `res.send()` with a string sends `text/html`. I used it for `/hello`, `/robots.txt`
  and the non-API 404.
- **JSON.stringify(data, null, 2)** – The third argument adds indentation, so JSON is shown neatly
  in the `<pre>` element on the page.
- **import.meta.dirname** – In ES modules there is no `__dirname`. `import.meta.dirname` gives the
  folder of the current file, so `express.static` finds `public/` even if the server is started from
  another folder.

## Challenges

- At first I got `Cannot use import statement outside a module` because `"type": "module"` was missing in package.json.
- My 404 fallback did not work until I placed it after all routes and before `app.listen`.
- I learned that in PowerShell I must use `curl.exe` instead of `curl`, and that curl runs in the terminal, not the browser console.