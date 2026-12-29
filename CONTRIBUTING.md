# Contributing

## Security issues

Please read [SECURITY.md](./SECURITY.md).


## Bug reports

Bug reports should be submitted to either the [GitHub issues](https://github.com/mkody/twitch-emoticons/issues) or the [Tangled issues](https://tangled.org/kdy.ch/twitch-emoticons/issues) pages.  
Please include as much information as possible, including steps to reproduce the issue and any relevant logs or error messages.


## Feature requests

Feature requests should also be submitted to either the [GitHub issues](https://github.com/mkody/twitch-emoticons/issues) or the [Tangled issues](https://tangled.org/kdy.ch/twitch-emoticons/issues) pages.  
Please include a clear description of the feature and any relevant use cases.   If you can sketch out how the feature would work or look like, that would be even better.


## Pull requests

Please do not contribute to this repo if you are just passing-by.  
It is expected that you send a PR because you want to fix something that you have stumbled upon, or because you want to add/improve something that you are expecting to use yourself. Having a good understanding of the community and platform is also important to ensure that your contributions are relevant and useful.

Pull requests should be submitted to either our [GitHub pull requests](https://github.com/mkody/twitch-emoticons/pulls) or [Tangled pulls](https://tangled.org/kdy.ch/twitch-emoticons/pulls) pages.  
Please include a clear description of the changes, any relevant issue numbers, and ensure that your code passes `pnpm run lint` and `pnpm run test` (errors on seasonal emotes are fine) before submitting.  
You should also try to run `pnpm run esbuild` just in case, and update the documentation with `pnpm run build:docs` to keep everything up to date.  
(`pnpm run all` is a nice shortcut!)

Commit messages and the pull request body should be written by a human, not an AI. If you use AI for translation, please disclose it in the PR body.  
We want to make sure that you understand what you are contributing, and most importantly that you can answer questions/changes without waiting for your token limits to reset. Please also read our [AI usage](#ai-usage) section below.


## Documentation

Documentation is made with JSDoc. It is built and shipped in this repository in the [`docs`](./docs) folder and accessible online at <https://mkody.github.io/twitch-emoticons/> or <https://kody.tngl.io/twitch-emoticons/>.

To build it, run:
```bash
pnpm run build:docs
```


## AI usage

This repository is open to contributions from the community, but we have a strict policy regarding the use of AI-generated code. While AI tools MAY be used for research purposes, they SHOULD not be used to generate code that is submitted to this repository. All code contributions are expected to be written by humans and MUST be reviewed by other humans before being merged.

This repository's [0rwx rating](https://0rwx.com/) is expected to stay on `AI:R`.
