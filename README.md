FileShare is a minimalist, self-hosted file storage and private sharing server built with Node.js and Fastify. It is designed to run locally and be securely accessed across trusted devices via a private Tailscale network, eliminating the need for third-party cloud providers or router port forwarding.

The application supports drag-and-drop file uploads with real-time progress bars, image thumbnail previews, in-browser video playback with seeking support (HTTP Range), filtering and date sorting, direct downloads, and file deletion. All file paths undergo strict validation to prevent unauthorized access outside the storage directory.

Folder and File Structure

Plaintext
.
├── classes/
│   └── Verification.js
├── public/
│   └── index.html
├── routes/
│   ├── delete.js
│   ├── download.js
│   ├── files.js
│   └── upload.js
├── storage/
├── package.json
└── server.js
server.js: The main entry point that initializes the Fastify server, registers static file and multipart upload plugins (@fastify/static and @fastify/multipart), automatically creates required directories if missing, mounts all routes, and starts listening on port 3000.

classes/Verification.js: The security layer responsible for sanitizing filenames and validating file paths, preventing path traversal attacks (such as attempts to access files outside storage/ using ../).

routes/: Contains all API endpoints for the server:

upload.js: Handles POST /upload, receiving files via streams and writing them directly to disk without overloading system RAM.

files.js: Handles GET /files, reading the storage/ directory and returning metadata (name, size, type, and modification date) for each file.

download.js: Handles GET /download/:filename, serving files for direct download or inline browser viewing, including HTTP Range header support for video streaming and timeline scrubbing.

delete.js: Handles DELETE /files/:filename, validating the filename and removing it from disk.

public/: Holds static frontend assets served to the browser. Contains index.html, which provides the dark-mode interface, drag-and-drop upload zone, progress bar, filters, sorting controls, image thumbnails, and video playback modal.

storage/: The directory where uploaded files are physically stored. It is created automatically when the server starts and should be excluded from version control (.gitignore).

package.json: The Node.js configuration file listing project dependencies (fastify, @fastify/multipart, @fastify/static) and metadata.

Local Installation and Setup

Ensure Node.js (v20 or higher) is installed on the host machine.

Clone the repository, navigate into the project directory, and install dependencies with npm install.

Start the server by running node server.js.

The server will start at http://localhost:3000 and automatically generate the storage/ and public/ folders if they do not exist.

Accessing and Sharing via Tailscale

Tailscale creates an encrypted peer-to-peer private network (a tailnet) between your connected devices. To access the server remotely from another device or share it with someone else:

Install and connect Tailscale on the host machine: Install Tailscale on the computer running node server.js, sign in to your account, and enable the connection.

Find the server's private IP (100.x.x.x): Click the Tailscale icon in your system tray or run tailscale ip -4 in the terminal to get the host machine's Tailscale IPv4 address.

Connect client devices:

For your own devices (phone, laptop, secondary PC): Install the Tailscale app on the client device, sign in with the same account used on the host machine, and turn Tailscale on.

For another person with their own Tailscale account: Open the Tailscale admin console at [login.tailscale.com/admin/machines](https://login.tailscale.com/admin/machines), locate the host machine, click the three-dot menu (...) next to it, select Share..., and send an invite to their Tailscale account email. Once they accept the invite and activate Tailscale on their device, they will have access to the host.

Open the app in a browser: With node server.js running on the host and Tailscale active on the client device, open a browser and navigate to http://<HOST-TAILSCALE-IP>:3000 (for example, [http://100.124.67.113:3000](http://100.124.67.113:3000)).

Security Considerations

Because the application does not include built-in user authentication or password protection, anyone who can reach the web interface can upload, view, download, and delete files. Keep access restricted strictly to your private Tailscale network, never expose the port publicly using Tailscale Funnel, only share the host machine with trusted individuals, and ensure inbound TCP traffic on port 3000 is allowed through your host machine's firewall if other tailnet devices cannot connect.
