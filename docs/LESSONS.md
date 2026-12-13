# Lessons

- The built-in browser blocks amazon.in. Work from user screenshots; never try to get around the block.
- A sticky table header inside an `overflow-x: auto` wrapper sticks to the wrapper, not the page. Only allow sideways scroll on narrow screens.
- Check simulated numbers against reality before showing them (the first battery model drained a MacBook by 7pm, which isn't believable).
- "Better on 7 of 10 specs" recommended a 2.8★, frequently returned laptop. Counting spec wins ignores trust; the headline pick must weigh the trusted rating.
- Editing regexes through sed or a Python heredoc ate backslashes twice (`\s` became `s`; `\b` became a backspace character). Edit regex lines with the Edit tool, then test the exact question that uses them.
- `python -m http.server` sends no cache headers, so the browser kept running old scripts after edits and a fix looked broken (the "Best value" badge). Serve with `serve.py` (Cache-Control: no-store), version script links (`?v=2`), and check `performance` transfer sizes before trusting a browser test.
