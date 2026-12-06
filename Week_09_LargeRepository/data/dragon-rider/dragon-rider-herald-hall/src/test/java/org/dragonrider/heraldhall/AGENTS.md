# heraldhall

- `AbstractCommandLineTest` captures standard output/error for command-result assertions. Connected and disconnected tests exercise different processor states.
- `ParserTest` covers CLI parsing; `AnsiTerminalTest` checks ANSI enums, OS helpers and entry-point simulation. Preserve stream cleanup when changing fixtures.
