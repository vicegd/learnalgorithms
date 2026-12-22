// Where the code of the CodeTabs blocks runs when the reader presses "Run".
//
// Python and JavaScript run in the reader's browser (static/workers). Java runs
// on the server: POST /run of the API, which passes it to the isolated code
// runner of api/runner (installed on the server on 22 December 2026; the
// privacy page says so). Remove 'java' to hide its Run button.

export const SERVER_LANGUAGES = ['java'];

export const RUN_ENDPOINT = 'https://api.learnalgorithms.dev/run';
