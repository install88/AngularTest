# NgZone Demo Project

## Overview
A full-stack demonstration project showing the difference between Angular's HttpClient and native fetch API regarding NgZone and change detection.

## Project Structure
- **Backend**: Spring Boot REST API (port 8080)
- **Frontend**: Angular 17 application (port 5000)

## Key Features
1. Employee List display with HTTP data fetching
2. Three different data loading methods:
   - HttpClient (works correctly with NgZone)
   - Fetch RAW (demonstrates NgZone issue)
   - Fetch FIXED (using NgZone.run() to fix the issue)

## Current State
- ✅ Backend Spring Boot API running on port 8080
- ✅ Frontend Angular app running on port 5000
- ✅ H2 in-memory database with 5 sample employee records
- ✅ All three HTTP request methods implemented
- ✅ Comprehensive README with demo instructions

## Architecture Decisions
- **2025-11-22**: Initial project setup
  - Used Spring Boot 3.2.0 with H2 in-memory database for simple backend
  - Angular 17 with standalone components
  - Configured to bind frontend to 0.0.0.0:5000 for Replit iframe compatibility
  - Added comprehensive logging to demonstrate NgZone behavior

## User Preferences
None specified yet.

## Recent Changes
- **2025-11-22**: Complete project implementation
  - Created Spring Boot backend with Employee entity and REST API
  - Built Angular frontend with three different HTTP request methods
  - Fixed NgZone demonstration by using `ngZone.runOutsideAngular()` in fetch RAW method
  - Added detailed console logging to demonstrate NgZone issues
  - Created comprehensive Chinese README with step-by-step demo instructions
  - Verified NgZone issue properly demonstrates: data loads but view shows 0 until button click
