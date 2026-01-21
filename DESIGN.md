System Design Documentation
1. Architecture Overview
End-to-end Request Flow
The system follows an asynchronous processing model to ensure stability and responsiveness:

Code Session Creation: The client initiates a session via POST /code-sessions, creating a record in PostgreSQL with the selected language.

Autosave Behavior: As the user types, PATCH /code-sessions/{id} updates the source_code field in the database, ensuring no progress is lost.

Execution Request: When the user clicks "Run", POST /run validates the session state and dispatches a job to the Redis queue.

Background Execution: A dedicated Worker pulls the job from the queue, executes the code in a controlled environment, and captures the output.

Result Polling: The client calls GET /executions/{id} to track the status and retrieve the final results (stdout or stderr).

Queue-based Execution Design
The architecture utilizes BullMQ (Redis) as a message broker between the API Server and the Worker. This design provides several benefits:

Decoupling: The API Server is not blocked while waiting for code execution results.

Load Smoothing: The queue acts as a buffer, preventing the system from crashing during high-traffic spikes.

Execution Lifecycle and State Management
Every execution follows a strict lifecycle to maintain system observability:

QUEUED: The job is waiting in the BullMQ queue.

RUNNING: The Worker has picked up the job and started a child process.

Final States:

COMPLETED: Code ran successfully with captured output.

FAILED: Syntax errors or runtime crashes occurred.

TIMEOUT: The process was forcibly terminated after exceeding the 5-second limit.

2. Reliability & Data Model
Idempotency & Safety Handling
Preventing Duplicate Executions: The ExecutionsService performs a state check before queuing a job. If a session already has an active execution (QUEUED or RUNNING), new requests are rejected with a 400 Bad Request error. This prevents resource exhaustion from "spamming" the run button.

Failure Handling
Error Capture: All execution errors are caught and stored in the stderr field, providing users with clear feedback for debugging.

Job Retries: BullMQ is configured to retry jobs that fail due to transient system issues (e.g., database connection blips).

Safe Recovery: Execution data is persisted independently, allowing for history retrieval even if a Worker crashes and restarts.

3. Scalability Considerations
Horizontal Scaling: The system can scale by deploying multiple Worker containers across different servers, all consuming from the same shared Redis queue.

Concurrency Control: Each Worker is limited to a specific number of concurrent jobs to prevent CPU starvation on the host machine.

Bottlenecks: Redis can become a bottleneck at extreme scales. This can be mitigated by using Redis Cluster or optimizing job data payloads.

4. Trade-offs
Technology Choice: Used BullMQ instead of a custom solution to leverage built-in features like retries, delays, and robust state management.

Optimization Priority: The system is optimized for Reliability and Safety over raw speed. Accepting minor queue latency ensures the main API server remains stable even when users run malicious code like infinite loops.

Production Readiness Gaps:

Advanced Sandboxing: Currently using child_process. Production should move toward gVisor or Firecracker for better kernel-level isolation.

Real-time Communication: Future iterations should implement WebSockets (Socket.io) instead of client-side polling for a better user experience.