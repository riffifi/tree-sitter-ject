//! This crate provides Ject language support for the tree-sitter parsing library.
//!
//! To use this crate, add it as a dependency in your Cargo.toml, then use the
//! `language` function to get the tree-sitter Language for Ject.

pub const GRAMMAR: &str = include_str!("../../src/grammar.json");
pub const HIGHLIGHTS_QUERY: &str = include_str!("../../queries/highlights.scm");
pub const INJECTIONS_QUERY: &str = include_str!("../../queries/injections.scm");
pub const LOCALS_QUERY: &str = "";
pub const TAGS_QUERY: &str = "";
pub const BRACKETS_QUERY: &str = include_str!("../../queries/brackets.scm");
pub const OUTLINE_QUERY: &str = include_str!("../../queries/outline.scm");
pub const INDENTS_QUERY: &str = include_str!("../../queries/indents.scm");

pub fn language() -> tree_sitter::Language {
    unsafe { tree_sitter_ject() }
}

extern "C" {
    fn tree_sitter_ject() -> tree_sitter::Language;
}

#[cfg(test)]
mod tests {
    #[test]
    fn test_can_load_grammar() {
        let mut parser = tree_sitter::Parser::new();
        parser.set_language(super::language()).expect("Error loading Ject language");
    }
}
