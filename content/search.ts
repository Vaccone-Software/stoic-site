import { Schema } from "effect";

// What search engines are told: each page's title and description in the
// words a developer types when they have the problem, not the words the
// page uses once they are reading. Decoded at build, so a title that would
// be cut off in a result fails the build instead of shipping.

/** The one address the site is known by. GitHub Pages serves a copy under
    /stoic-site; every page names this host as canonical, so the copy is
    never counted as a second site. */
export const origin = "https://stoic.vaccone.software";

// Results cut a title near 60 characters and a description near 160. The
// template adds " · Stoic", so a page title stays under 62.
const Title = Schema.NonEmptyString.check(Schema.isMaxLength(62));
const Description = Schema.NonEmptyString.check(Schema.isMaxLength(160));
const Entry = Schema.Struct({ title: Title, description: Description });

const Search = Schema.Struct({
  home: Schema.Struct({
    title: Schema.NonEmptyString.check(Schema.isMaxLength(70)),
    description: Description,
  }),
  adopting: Entry,
  design: Entry,
  changelog: Entry,
  credits: Entry,
  /** By contract slug. A contract the library adds before it has an entry
      here is described from its own title and summary. */
  contracts: Schema.Record(Schema.String, Entry),
});

export const search = Schema.decodeUnknownSync(Search)({
  home: {
    title: "Stoic: Swift Library for Timeouts, Retries and Crash-Safe Storage",
    description:
      "Stoic is a Swift library for code that has to keep working: timeouts that cancel, retries with budgets, supervision, crash-safe files and deterministic tests.",
  },
  adopting: {
    title: "Adopting Stoic in an Existing Swift App",
    description:
      "How to adopt Stoic in an existing Swift app one call site at a time: the package, the lint plugin, and which hand-rolled patterns to replace first.",
  },
  design: {
    title: "Design: Principles and Contracts for Robust Swift",
    description:
      "The design of Stoic: its principles, its architecture, and one written contract for each primitive, from deadlines and retries to supervision and storage.",
  },
  changelog: {
    title: "Changelog and Release Notes",
    description:
      "Every release of Stoic, the Swift robustness library, newest first: what is new, what changed and what was fixed, from its GitHub releases.",
  },
  credits: {
    title: "Image Credits",
    description:
      "Where the engraved plates on the Stoic homepage come from, and the licence each one is used under.",
  },
  contracts: {
    "01-time-and-deadlines": {
      title: "Timeouts and Deadlines for Swift Concurrency",
      description:
        "Deadlines that propagate through the task tree, timeouts that cancel, and the one safe way to stop waiting for work that will not stop, in Swift.",
    },
    "02-schedules-and-retry": {
      title: "Retry with Exponential Backoff and Jitter in Swift",
      description:
        "Retries as policy, not loops: schedules with backoff and jitter, retry budgets and idempotency keys, so a retry never turns an outage into a bigger one.",
    },
    "03-concurrency": {
      title: "Structured Concurrency Patterns for Swift",
      description:
        "Only the latest, at most n at once, first good answer, one shared fetch: the task group shapes apps hand-roll, with cancellation and failure written down.",
    },
    "04-scopes-and-resources": {
      title: "Scopes and Cleanup That Always Runs in Swift",
      description:
        "Resources released when a scope ends in Swift, on success, failure or cancellation, in reverse order, shielded from cancellation and within a bounded time.",
    },
    "05-errors": {
      title: "Structured Errors and Error Reports in Swift",
      description:
        "Errors classified, not flattened: the original error kept matchable, what the app was doing at each layer, and whether to retry, give up or tell the user.",
    },
    "06-validation": {
      title: "Strict JSON Parsing and Schema Validation in Swift",
      description:
        "Parse, don't validate: one declaration per type drives decoding, encoding, defaults, error messages, JSON Schema export and migrations, in Swift.",
    },
    "07-state-machines": {
      title: "Typed State Machines for Swift Concurrency",
      description:
        "Illegal states made unrepresentable, and work that belongs to a state: a Swift state machine that cancels a phase's tasks when the phase ends.",
    },
    "08-services-and-lifecycle": {
      title: "Service Graphs and App Lifecycle in Swift",
      description:
        "A dependency graph for an app's long-lived services: started in order, stopped in reverse when the app quits or a test ends, each within a deadline.",
    },
    "09-supervision": {
      title: "Supervisors and Restart Strategies for Swift",
      description:
        "Erlang-style supervision for Swift: long-lived work restarted with backoff and intensity limits, so a persistent fault never becomes a crash loop.",
    },
    "10-resilience-policies": {
      title: "Circuit Breakers, Bulkheads and Rate Limits in Swift",
      description:
        "Policies that decide whether to call at all: a circuit breaker, a bulkhead, a rate limiter and a hedge for Swift, composed without nesting their errors.",
    },
    "11-observability": {
      title: "Observability for Swift Async Code",
      description:
        "Every decision a Stoic primitive makes on its own, a retry, a restart, an open circuit, reported as a structured event you can log, count or trace.",
    },
    "12-testing": {
      title: "Deterministic Simulation Testing in Swift",
      description:
        "Test clocks, seeded randomness and injected faults that make time and failure controllable, so concurrent Swift code is tested the same way every run.",
    },
    "13-build-enforcement": {
      title: "Lint Rules for Swift Concurrency Hangs",
      description:
        "A build plugin that fails the build on blocking calls in async code, swallowed cancellation and unbounded waits, and names the replacement for each.",
    },
    "14-guidance": {
      title: "Writing Robust Swift with Coding Agents",
      description:
        "How Stoic is shaped for coding agents as well as people: compiler-checked guidance, worked examples and no escape hatch without a stated reason.",
    },
    "15-persistence": {
      title: "Atomic File Writes and Crash-Safe Storage in Swift",
      description:
        "Files a crash, a power loss or a full disk cannot corrupt: atomic writes that flush the drive's cache, journals, and recovery on the next launch.",
    },
    "18-settings": {
      title: "Crash-Safe Settings Files in Swift",
      description:
        "Settings that survive a crash mid-write, a renamed field, an older app version and an invalid value: typed, validated and migrated, in Swift.",
    },
    "19-http": {
      title: "A Resilient HTTP Client for Swift",
      description:
        "Per-attempt timeouts, Retry-After, idempotent retries that never charge a card twice, circuit breakers per host and errors that say what failed.",
    },
    "20-time-shaping": {
      title: "Debounce, Throttle and Expiring Caches in Swift",
      description:
        "A debouncer, a throttler, an expiring cache and a broadcast for Swift concurrency, each measured on an injectable clock so tests decide when time passes.",
    },
    "21-platform-integration": {
      title: "Reachability, Background Tasks and Keychain in Swift",
      description:
        "The network that comes and goes, background time the system takes back, and secrets that outlive a launch: Apple frameworks behind testable protocols.",
    },
    "22-operations": {
      title: "Choosing Timeouts and Retry Limits for Backends in Swift",
      description:
        "Attempts, delays, timeouts and breaker thresholds derived from the few facts each party knows, so call sites stop drifting from each other and the backend.",
    },
    "23-downloads": {
      title: "Resumable, Verified Large Downloads in Swift",
      description:
        "Downloads that resume where they stopped, refuse a file that changed on the server, and verify the digest as the bytes arrive, for models and media.",
    },
    "24-sealed-storage": {
      title: "Encrypted File Storage for Apple Apps in Swift",
      description:
        "Files sealed so backups, sync folders and other apps read nothing: authenticated encryption with the key in the Keychain, never beside the data.",
    },
  },
});

/** The canonical address of a path on this site. */
export const canonical = (path: string) => `${origin}${path}`;
