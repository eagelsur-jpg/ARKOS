# ARKOS Output

Responsibilities

- Persist RenderedArtifacts
- Support multiple output targets
- Isolate filesystem operations

Architecture

RenderedArtifact
        │
        ▼
OutputWriter
        │
        ▼
FilesystemWriter

Future writers

- GitWriter
- ZipWriter
- DockerWriter
- VPSWriter
