# el

- `ExpressionParser` builds an `ExpressionNode` tree for feature expressions with AND, OR and NOT operators. Nodes evaluate a map of feature states.
- `ExpressionFlipStrategy` requires an `expression` init parameter and also permits an expression supplied in `ToggleContext`. Coordinate grammar changes with the parser and strategy tests.
