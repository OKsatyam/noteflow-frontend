export const queryKeys = {
    // pages
    pages: (username: string) => ["pages", username],
    page: (pageId: string) => ["page", pageId],
    trashedPages: (username: string) => ["pages", "trash", username],

    // folders
    folders: (username: string) => ["folders", username],

    // user
    user: (username: string) => ["user", username],
    checkUsername: (username: string) => ["checkUsername", username],
};