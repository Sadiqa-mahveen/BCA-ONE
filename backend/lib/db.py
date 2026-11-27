INDEXES: dict[str, list[IndexModel]] = {
    "status_checks": [IndexModel([("timestamp", DESCENDING)], name="timestamp_desc")],
    # per-user study data
    "users": [IndexModel([("user_id", ASCENDING)], name="user_id", unique=True)],
    "bookmarks": [IndexModel([("user_id", ASCENDING), ("created_at", DESCENDING)], name="user_created")],
    "path_progress": [IndexModel([("user_id", ASCENDING), ("path_slug", ASCENDING)], name="user_path")],
    "timetable": [IndexModel([("user_id", ASCENDING), ("day", ASCENDING), ("start", ASCENDING)], name="user_day_start")],
    "deadlines": [IndexModel([("user_id", ASCENDING), ("due", ASCENDING)], name="user_due")],
    "exams": [IndexModel([("user_id", ASCENDING), ("exam_date", ASCENDING)], name="user_exam")],
    # public catalog
    "library_items": [IndexModel([("semester", ASCENDING), ("subject", ASCENDING)], name="sem_subject")],
    "pyq_papers": [IndexModel([("semester", ASCENDING), ("year", DESCENDING)], name="sem_year")],
    "syllabus": [IndexModel([("semester", ASCENDING)], name="semester", unique=True)],
    "learning_paths": [IndexModel([("slug", ASCENDING)], name="slug", unique=True)],
    "lab_resources": [IndexModel([("subject", ASCENDING), ("semester", ASCENDING)], name="subject_sem")],
    "code_examples": [IndexModel([("language", ASCENDING)], name="language")],
    "updates": [IndexModel([("posted_at", DESCENDING)], name="posted_at_desc")],
    "community_posts": [IndexModel([("created_at", DESCENDING)], name="created_at_desc")],
    "replies": [IndexModel([("post_id", ASCENDING), ("created_at", ASCENDING)], name="post_created")],
    "memories": [IndexModel([("created_at", DESCENDING)], name="created_at_desc")],
}
