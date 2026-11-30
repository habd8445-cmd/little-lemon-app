# Little Lemon Food Ordering App

A React Native (Expo) mobile application built for the Meta React Native Specialization Capstone Project.

## Features
- **Onboarding Screen:** User registration with name and email validation stored locally via `AsyncStorage`.
- **Home Screen:** Fetches menu items from the remote API, caches them locally in `SQLite`, and supports real-time search & multi-category filtering (`Starters`, `Mains`, `Desserts`).
- **Profile Screen:** Allows users to view and edit personal information, upload or remove a profile avatar, manage email notification preferences, and log out.

## How to Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the Expo development server:
   ```bash
   npx expo start
   ```

3. Scan the QR code using the **Expo Go** app on Android or iOS.

## Wireframes

| Clean Wireframe | Annotated Wireframe (Grid & Structure) |
| :---: | :---: |
| ![Clean Wireframe](<./iPhone 14 Plus - Hashim Abdulazim.png>) | ![Annotated Wireframe](./Wireframe.png) |
