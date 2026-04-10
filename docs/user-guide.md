# User Guide

## Registering

- To create a new organisation, fill in name, email, and password, then leave organisation ID blank.
- To join an existing organisation, enter its organisation ID during registration.

## Logging In

- Use your organisation ID, email, and password.

## Uploading Videos

- Only `editor` and `admin` users can upload.
- Select a supported file type: `mp4`, `webm`, `mov`, or `mkv`.
- Add optional metadata like title, description, and category.

## Reviewing Processing

- Upload progress appears during transfer.
- Processing progress updates live in the dashboard as the backend stages complete.
- Each video is classified as `safe` or `flagged`.

## Streaming

- Once processing reaches `ready`, the player unlocks.
- The browser streams the video using range requests for smoother playback.

## Admin Controls

- Admins can view tenant members.
- Admins can promote or demote users between `viewer`, `editor`, and `admin`.
