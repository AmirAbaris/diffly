const doctorConfig = {
  ignore: {
    // Challenge snippets are intentionally vulnerable training content (SECURITY.md).
    files: [".venv/**", "content/**"],
  },
}

export default doctorConfig
