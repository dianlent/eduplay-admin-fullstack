flowchart TD
    Start[Start]
    SignIn[Sign In Sign Up]
    AuthProcess[Authentication Process]
    RoleCheck{Check User Role}
    AdminPanel[Admin Dashboard]
    TeacherPortal[Teacher Portal]
    StudentHub[Student Hub]
    UserMgmt[User Management]
    CourseEditor[Course Editor]
    GameBuilder[Game Builder]
    ContentViewer[Learning Modules]
    GamePlay[Educational Games]
    Logout[Logout]

    Start --> SignIn
    SignIn --> AuthProcess
    AuthProcess --> RoleCheck
    RoleCheck -->|Admin| AdminPanel
    RoleCheck -->|Teacher| TeacherPortal
    RoleCheck -->|Student| StudentHub
    AdminPanel --> UserMgmt
    TeacherPortal --> CourseEditor
    TeacherPortal --> GameBuilder
    StudentHub --> ContentViewer
    StudentHub --> GamePlay
    UserMgmt --> Logout
    CourseEditor --> Logout
    GameBuilder --> Logout
    ContentViewer --> Logout
    GamePlay --> Logout