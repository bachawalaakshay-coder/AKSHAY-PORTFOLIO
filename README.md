# B. Akshay — Portfolio (V2)

Upgraded, zero-external-dependency personal portfolio for **B. Akshay** (first-year AI & ML diploma student at **Government Institute of Electronics, Secunderabad**).

## V2 Upgrades

- **Zero-Blocking Offline Typography**: Instant rendering in Termux/Android with zero external font network stalls.
- **Live Hero Console (`▶ Run`)**: Switch between `01_c_core.c`, `02_aiml.md`, and `03_profile.json`, and click **▶ Run** to simulate compiling and executing your C profile.
- **Theme Accent Switcher**: Switch between **Signal Amber**, **Cyber Cyan**, and **Studio Emerald** (saved in `localStorage`), updating both UI accents and the 3D wireframe canvas.
- **Upgraded Interactive Logic Lab**:
  - **Number Guessing Game**: Tracks guess history pills (`↑`, `↓`, `✓`) and displays the binary-search optimal move bound (`⌈log₂(N)⌉`).
  - **Matrix Calculator (2×2 & 3×3)**: Supports `A + B`, `A − B`, `A × B`, `Transpose(A)`, and **Determinant `det(A)`** for both 2×2 and 3×3 matrices.
- **One-Handed Mobile Quick-Dock + Desktop Command Palette (`Ctrl+K` / `⌘K`)**: Effortless thumb navigation on Android and instant keyboard jump on desktop.
- **Cropped & Enhanced Certificates (`assets/*.jpg`)**: All 4 original certificates perspective-corrected, tightly cropped, and enhanced (`1600×1132`), with a lightbox featuring Zoom, Prev/Next, Touch Swipe, and Download.

## Run on Android (Termux)

1. Grant storage access (first time only):
   ```bash
   termux-setup-storage
   ```
2. Install Python and Unzip:
   ```bash
   pkg update && pkg install python unzip -y
   ```
3. Extract and enter the folder:
   ```bash
   cd ~/storage/downloads
   unzip akshay-portfolio-v2.zip
   cd akshay-portfolio-v2
   ```
4. Start the server:
   ```bash
   python -m http.server 8080
   ```
5. Open `http://localhost:8080` in Chrome.
