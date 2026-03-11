module.exports = grammar({
  name: 'ject',

  extras: $ => [/\s+/, $.comment, $.block_comment],

  word: $ => $.identifier,

  rules: {
    source_file: $ => repeat($._top_level),

    _top_level: $ => choice(
      $.function_definition,
      $.class_statement,
      $.let_statement,
      $.if_statement,
      $.while_statement,
      $.for_statement,
      $.match_expression,
      $.try_statement,
      $.return_statement,
      $.import_statement,
      $.expression_statement,
    ),

    // Comments
    comment: $ => seq('#', /.*/),
    block_comment: $ => seq('#*', /[^*]*\*+([^/*][^*]*\*+)*/, '*#'),

    // Functions
    function_definition: $ => seq(
      optional('export'),
      'fn',
      $.identifier,
      $.parameter_list,
      $.block,
    ),

    parameter_list: $ => seq('(', optional($.parameters), ')'),
    parameters: $ => seq($.identifier, repeat(seq(',', $.identifier))),

    block: $ => seq($.block_body, 'end'),
    block_body: $ => repeat1($._statement),

    // Statements
    _statement: $ => choice(
      $.let_statement,
      $.class_statement,
      $.if_statement,
      $.while_statement,
      $.for_statement,
      $.match_expression,
      $.try_statement,
      $.return_statement,
      $.break_statement,
      $.continue_statement,
      $.throw_statement,
      $.print_statement,
      $.expression_statement,
    ),

    let_statement: $ => seq('let', $.identifier, '=', $._expression),
    class_statement: $ => prec.right(seq('struct', $.identifier, optional(seq('{', optional($.struct_fields), '}')))),
    struct_fields: $ => seq($.identifier, repeat(seq(',', $.identifier))),

    if_statement: $ => seq(
      'if', $._expression, 'then', $.block_body,
      repeat(seq('elseif', $._expression, 'then', $.block_body)),
      optional(seq('else', $.block_body)),
      'end',
    ),

    while_statement: $ => seq('while', $._expression, 'do', $.block_body, 'end'),
    for_statement: $ => seq('for', $.identifier, 'in', $._expression, 'do', $.block_body, 'end'),

    match_expression: $ => seq(
      'match', $._expression,
      repeat1(seq($._expression, '=>', $._expression)),
      'end',
    ),

    try_statement: $ => seq(
      'try', $.block_body,
      repeat(seq('catch', $.identifier, $.block_body)),
      'end',
    ),

    return_statement: $ => prec.right(seq('return', optional($._expression))),
    break_statement: $ => 'break',
    continue_statement: $ => 'continue',
    throw_statement: $ => seq('throw', $._expression),
    print_statement: $ => seq('print', $._expression),

    // Imports
    import_statement: $ => choice(
      seq('import', $.string),
      seq('import', $.string, 'as', $.identifier),
      seq('import', '{', $.import_items, '}', 'from', $.string),
    ),
    import_items: $ => seq($.identifier, repeat(seq(',', $.identifier))),

    expression_statement: $ => $._expression,

    // Expressions
    _expression: $ => choice(
      $.identifier,
      $.string,
      $.number,
      $.boolean,
      $.nil,
      $.call_expression,
      $.binary_expression,
      $.unary_expression,
      $.assignment_expression,
      $.member_expression,
      $.array,
      $.unique_array,
      $.dictionary,
      $.lambda,
      $.parenthesized_expression,
      $.struct_instance,
    ),

    // Literals
    identifier: $ => /[a-zA-Z_][a-zA-Z0-9_]*/,
    string: $ => seq('"', repeat(choice($.string_content, $.string_interpolation)), '"'),
    string_content: $ => /[^"$]+/,
    string_interpolation: $ => seq('${', $._expression, '}'),
    number: $ => /\d+/,
    boolean: $ => choice('true', 'false'),
    nil: $ => 'nil',

    // Operators
    binary_expression: $ => prec.left(10, seq($._expression, choice('+', '-', '*', '/', '%', '==', '!=', '<=', '>=', '<', '>', '&&', '||', '..', 'and', 'or'), $._expression)),
    unary_expression: $ => prec.right(30, seq(choice('-', '!', 'not'), $._expression)),
    assignment_expression: $ => prec.right(5, seq($.identifier, choice('=', '+=', '-=', '*=', '/=', '%='), $._expression)),

    call_expression: $ => prec.left(40, seq($._expression, '(', optional($.arguments), ')')),
    arguments: $ => seq($._expression, repeat(seq(',', $._expression))),

    member_expression: $ => prec.left(45, seq($._expression, '.', $.identifier)),
    parenthesized_expression: $ => prec(50, seq('(', $._expression, ')')),

    // Collections
    array: $ => seq('[', optional(seq($._expression, repeat(seq(',', $._expression)))), ']'),
    unique_array: $ => seq('{|', optional(seq($._expression, repeat(seq(',', $._expression)))), '|}'),
    dictionary: $ => seq('{', optional($.pairs), '}'),
    pairs: $ => seq($.pair, repeat(seq(',', $.pair))),
    pair: $ => seq($.identifier, ':', $._expression),

    // Structs
    struct_instance: $ => seq('new', $.identifier, '{', optional($.struct_field_values), '}'),
    struct_field_values: $ => seq($.struct_field_value, repeat(seq(',', $.struct_field_value))),
    struct_field_value: $ => seq($.identifier, ':', $._expression),

    // Lambda
    lambda: $ => seq('lambda', $.parameter_list, '->', $._expression),
  },
});
