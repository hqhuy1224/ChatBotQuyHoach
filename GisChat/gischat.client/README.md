# GischatClient

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.6.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Anonymous chat users

The client stores an anonymous chat user ID in browser localStorage under `gischat.anonymousUserId`. It is reused when the chat is reopened or the page is reloaded; starting a new conversation does not change it. Clearing browser data, using a different browser or private session, or changing the site origin (scheme, host, or port) can result in a different ID. Browser storage must be available.

This ID is not authentication: users can change it, and it must not be used to protect private data or authorize access. Different people sharing the same browser profile and site origin share the ID. Use HTTPS for deployments and server-side authentication if verified identities are needed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
