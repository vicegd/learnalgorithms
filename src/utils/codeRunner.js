// Where the code of the CodeTabs blocks runs when the reader presses "Run".
//
// Python and JavaScript run in the reader's browser (static/workers). Java runs
// on the server: POST /run of the API, which passes it to the isolated code
// runner of api/runner. Add 'java' here only once the runner is installed on
// the server (see api/runner/README.md), and say so on the privacy page.

export const SERVER_LANGUAGES = [];

export const RUN_ENDPOINT = 'https://api.learnalgorithms.dev/run';
