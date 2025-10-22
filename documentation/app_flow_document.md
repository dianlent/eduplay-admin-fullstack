# App Flow Document

## Onboarding and Sign-In/Sign-Up
A brand-new user arrives at the application by navigating to the landing page or by following a shared link. The first visible screen provides options to sign in or to sign up. When choosing to sign up, the user is presented with a simple form requesting their email address and a password. After filling in these fields and clicking the “Create Account” button, the application sends a verification email. The user follows the link in that email to confirm their address, at which point they are redirected to the sign-in page.

For returning users, the sign-in form accepts the registered email and password. Upon successful authentication, the user is brought into the protected area of the app. If a user forgets their password, they click the “Forgot Password” link beneath the form, enter their email, and receive a password reset link. That link leads them to a page where they set a new password and then sign in normally.

At any time after logging in, the user can sign out by clicking their profile avatar in the header and selecting “Sign Out” from the menu. This action instantly ends the session and returns them to the public landing page.

## Main Dashboard or Home Page
After signing in, each user lands on the main dashboard located at `/app/dashboard`. The dashboard is divided into three regions: a top header, a left sidebar, and a central content area. The header displays the user’s name, a theme toggle for light or dark mode, and the profile menu for signing out or accessing settings. The sidebar offers role-specific navigation links. Administrators see links labeled “Dashboard Home,” “User Management,” and “System Settings.” Teachers see “Dashboard Home,” “My Courses,” and “Course Editor.” Students see “Dashboard Home,” “Course Library,” and “My Progress.”

The central content area shows a welcome message and a set of summary cards. Administrators view counts of total users and recent registrations. Teachers see quick stats on draft and published courses. Students see the number of courses in progress and a link to resume the last lesson. Each card acts as a link to the corresponding detailed page.

## Detailed Feature Flows and Page Transitions
When an administrator clicks “User Management” in the sidebar, they navigate to `/app/dashboard/users`. This page presents a table listing every user along with their roles. To change a user’s role, the admin clicks an “Edit” button on the desired row. A modal dialog appears, allowing the admin to select a new role from a dropdown. After saving, the modal closes and the table refreshes with the updated role.

When a teacher clicks “Course Editor,” they arrive at `/app/dashboard/courses/new`. A form prompts for course title, description, and category. The teacher fills in these details, uploads supporting materials if needed, and clicks “Create Course.” The app then redirects to `/app/dashboard/courses/[id]`, the newly created course detail page. There, the teacher can add lessons by clicking “Add Lesson,” which opens a sub-page with fields for lesson title, content, and any interactive game settings. Submitting the lesson automatically lists it under the course.

From “My Courses,” teachers see a list of all courses they have authored. Clicking on any course name takes them to `/app/dashboard/courses/[id]/edit`, where they can update information or change the publication status. A “Preview” button opens a public-facing view of the course at `/courses/[id]/preview`, letting the teacher see exactly what students will encounter.

Students access the course library by clicking “Course Library.” The application navigates to `/app/dashboard/library`, displaying all published courses. Selecting a course routes them to `/courses/[id]`, the course player page. Here, students see a sequence of lessons and in-line educational games. When a student starts a lesson, the app navigates to `/courses/[id]/lessons/[lessonId]`. Upon completion, the student clicks “Mark Complete,” triggering an API call that saves progress to the database and then routes back to the lesson list with updated progress indicators.

To view detailed progress, a student chooses “My Progress” from the sidebar. This leads to `/app/dashboard/progress`, where each enrolled course is shown alongside completion percentages and game scores. Clicking on a specific entry reveals a breakdown of lesson-by-lesson progress and cumulative game performance.

All of these transitions use Next.js routing under the hood. Each link is a client-side transition, and protected routes check the user’s role before rendering. If the role is not authorized, the user never sees the restricted page.

## Settings and Account Management
Users access their personal settings by clicking the profile avatar in the header and selecting “Profile Settings.” This brings them to `/app/dashboard/profile`. The profile page displays fields for full name, email, and an option to change the password. To update the password, the user must enter their current password and choose a new one. Clicking “Save Changes” sends an API request that, when successful, shows a confirmation message.

On the same page, users can manage notification preferences. Toggles let them enable or disable email notifications for updates such as course invitations or system announcements. They can also switch between light and dark mode permanently or follow their system settings. After adjusting preferences, clicking “Save Preferences” writes these settings to the user’s record and returns them to the dashboard home.

Administrators have an additional “Billing” section under profile settings if subscription management is enabled. That section allows them to view the current plan, next billing date, and upgrade or downgrade subscriptions through an embedded payment widget. Completing a payment updates their billing status and returns them to the profile page.

## Error States and Alternate Paths
If a user submits invalid data on any form—such as leaving required fields empty or entering an improperly formatted email—fields highlight in red and display inline error messages like “This field is required” or “Enter a valid email.” During sign-in, an incorrect password yields a clear message: “Email or password is incorrect.”

When a user without the correct role attempts to visit a restricted page (for example, a student going to `/app/dashboard/users`), the application intercepts the request and renders a 403 Forbidden error page. This page explains that access is denied and provides a link back to the dashboard home.

If the network connection drops or an API call fails, a global toast notification appears saying “Something went wrong. Please check your connection and try again.” Pages that rely on fetched data display a fallback view with a “Retry” button. Clicking “Retry” reattempts the data fetch and returns to normal once the network is restored.

## Conclusion and Overall App Journey
From the very first visit to everyday interactions, the user experience guides each person smoothly through the platform. A new user signs up with an email, verifies their address, and signs in for the first time. Depending on whether they are an admin, teacher, or student, they are presented with a customized dashboard featuring the tools they need. Administrators manage users and system settings, teachers create, edit, and publish courses and lessons, and students explore learning materials, play educational games, and track their progress. The profile settings area lets everyone update personal information and notification preferences. At every step, the application handles errors gracefully and ensures that only authorized users see the right pages. In this way, eduplay-admin-fullstack delivers a clear, connected journey from onboarding through daily usage without missing a single feature or transition.