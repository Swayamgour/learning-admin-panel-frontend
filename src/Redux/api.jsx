import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const api = createApi({
    reducerPath: "api",
    tagTypes: [
        "Auth",
        "Profile",
        "Users",
        "Permissions",
        "Roles",
        "Courses",
        "Quizzes",
        "Plans",
        "Enrollments"
    ],

    baseQuery: fetchBaseQuery({
        baseUrl: "http://localhost:5000/api/v1/",
        // baseUrl: "https://learning-admin-panel-backend.onrender.com/api/v1/",
        prepareHeaders: (headers, { getState }) => {
            const token = localStorage.getItem("token");
            if (token) {
                headers.set("authorization", `Bearer ${token}`);
            }
            return headers;
        },
    }),

    endpoints: (builder) => ({

        // ==================== 🔐 AUTHENTICATION ====================

        /** 📝 Register new user */
        register: builder.mutation({
            query: (userData) => ({
                url: "auth/register",
                method: "POST",
                body: userData,
            }),
            invalidatesTags: ["Auth"],
        }),

        /** 🔑 Login user */
        login: builder.mutation({
            query: (credentials) => ({
                url: "auth/login",
                method: "POST",
                body: credentials,
            }),
            transformResponse: (response) => {
                if (response.token) {
                    localStorage.setItem("token", response.token);
                }
                return response;
            },
            invalidatesTags: ["Auth", "Profile"],
        }),

        /** 👤 Get current user profile */
        getMe: builder.query({
            query: () => "auth/me",
            providesTags: ["Profile"],
        }),

        // ==================== 🔐 PERMISSIONS ====================

        /** ✨ Create new permission (Superadmin only) */
        createPermission: builder.mutation({
            query: (permissionData) => ({
                url: "permissions",
                method: "POST",
                body: permissionData,
            }),
            invalidatesTags: ["Permissions"],
        }),

        /** 📋 Get all permissions */
        getAllPermissions: builder.query({
            query: () => "permissions",
            providesTags: ["Permissions"],
        }),

        /** 📦 Get permissions by module */
        getPermissionsByModule: builder.query({
            query: (module) => `permissions/module/${module}`,
            providesTags: ["Permissions"],
        }),

        /** 🗂️ Get modules with permissions */
        getModulesWithPermissions: builder.query({
            query: () => "permissions/modules/all",
            providesTags: ["Permissions"],
        }),

        /** ✏️ Update permission (Superadmin only) */
        updatePermission: builder.mutation({
            query: ({ id, ...data }) => ({
                url: `permissions/${id}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: ["Permissions"],
        }),

        /** 🗑️ Delete permission (Superadmin only) */
        deletePermission: builder.mutation({
            query: (id) => ({
                url: `permissions/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Permissions"],
        }),

        // ==================== 👥 ROLES ====================

        /** ✨ Create new role (Superadmin only) */
        createRole: builder.mutation({
            query: (roleData) => ({
                url: "roles",
                method: "POST",
                body: roleData,
            }),
            invalidatesTags: ["Roles"],
        }),

        /** 📋 Get all roles */
        getAllRoles: builder.query({
            query: () => "roles",
            providesTags: ["Roles"],
        }),

        /** 📊 Get role summary */
        getRoleSummary: builder.query({
            query: () => "roles/summary",
            providesTags: ["Roles"],
        }),

        /** 📖 Get single role */
        getRole: builder.query({
            query: (id) => `roles/${id}`,
            providesTags: ["Roles"],
        }),

        /** 🔄 Update role permissions (Superadmin only) */
        updateRolePermissions: builder.mutation({
            query: ({ id, permissions }) => ({
                url: `roles/${id}/permissions`,
                method: "PATCH",
                body: { permissions },
            }),
            invalidatesTags: ["Roles"],
        }),

        /** 🗑️ Delete role (Superadmin only) */
        deleteRole: builder.mutation({
            query: (id) => ({
                url: `roles/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Roles"],
        }),




        // ============ 👥 USER MANAGEMENT ============



        /** 📋 1. GET ALL USERS (Paginated, Filtered) */
        getAllUsers: builder.query({
            query: (params) => ({
                url: 'users',
                params: {
                    page: params?.page || 1,
                    limit: params?.limit || 10,
                    search: params?.search,
                    role: params?.role,
                    status: params?.status,
                    sort: params?.sort || '-createdAt',
                    fields: params?.fields,
                },
            }),
            providesTags: (result) =>
                result
                    ? [
                        ...result.data?.users?.map(({ _id }) => ({ type: 'Users', id: _id })),
                        { type: 'Users', id: 'LIST' },
                    ]
                    : [{ type: 'Users', id: 'LIST' }],
        }),

        /** 📋 2. GET SINGLE USER BY ID */
        getUserById: builder.query({
            query: (id) => `users/${id}`,
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),

        /** ✏️ 3. UPDATE USER */
        updateUser: builder.mutation({
            query: ({ id, ...data }) => ({
                url: `users/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'User', id },
                { type: 'Users', id: 'LIST' },
            ],
        }),

        /** 🗑️ 4. SOFT DELETE USER */
        deleteUser: builder.mutation({
            query: (id) => ({
                url: `users/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (result, error, id) => [
                { type: 'User', id },
                { type: 'Users', id: 'LIST' },
            ],
        }),

        /** 🗑️ 5. PERMANENT DELETE USER */
        permanentDeleteUser: builder.mutation({
            query: (id) => ({
                url: `users/${id}/permanent`,
                method: 'DELETE',
            }),
            // invalidatesTags: (result, error, id) => [
            //     { type: 'User', id },
            //     { type: 'Users', id: 'LIST' },
            // ],

            invalidatesTags: ['Users']
        }),

        /** 🔄 6. TOGGLE USER STATUS */
        toggleUserStatus: builder.mutation({
            query: (id) => ({
                url: `users/${id}/toggle-status`,
                method: 'PATCH',
            }),
            invalidatesTags: (result, error, id) => [
                { type: 'User', id },
                { type: 'Users', id: 'LIST' },
            ],
        }),

        /** 📊 7. GET USER STATISTICS */
        getUserStats: builder.query({
            query: () => 'users/stats',
            providesTags: ['Users'],
        }),

        /** 🔍 8. SEARCH USERS */
        searchUsers: builder.query({
            query: (searchTerm) => ({
                url: 'users/search',
                params: { q: searchTerm },
            }),
            providesTags: ['Users'],
        }),

        /** 🎓 9. GET ALL STUDENTS */
        getAllStudents: builder.query({
            query: (params) => ({
                url: 'users/students',
                params: {
                    page: params?.page || 1,
                    limit: params?.limit || 10,
                    search: params?.search,
                    sort: params?.sort || '-createdAt',
                },
            }),
            providesTags: ['Users'],
        }),

        // ==================== 👥 Super Admin ====================

        /** ✨ Create Admin/Manager (Superadmin only) */
        createAdminManager: builder.mutation({
            query: (userData) => ({
                url: "users/create-admin-manager",
                method: "POST",
                body: userData,
            }),
            invalidatesTags: ["Users"],
        }),

        /** 📋 Get all Admins and Managers */
        getAllAdminsManagers: builder.query({
            query: () => "users/admins-managers",
            providesTags: ["Users"],
        }),

        /** 🔍 Get user permissions by ID */
        getUserPermissions: builder.query({
            query: (id) => `users/${id}/permissions`,
            providesTags: ["Users"],
        }),

        /** ✏️ Assign custom permissions to user */
        assignUserPermissions: builder.mutation({
            query: ({ id, ...permissions }) => ({
                url: `users/${id}/permissions`,
                method: "PATCH",
                body: permissions,
            }),
            invalidatesTags: ["Users"],
        }),

        /** ✅ Check if current user has specific permission */
        checkUserPermission: builder.query({
            query: (permissionKey) => `users/check-permission/${permissionKey}`,
            providesTags: ["Profile"],
        }),

        // ==================== 📚 COURSES ====================

        // ============ 📚 COURSE ENDPOINTS ============

        /** ✨ Create new course */
        createCourse: builder.mutation({
            query: (courseData) => ({
                url: 'courses',
                method: 'POST',
                body: courseData,
            }),
            invalidatesTags: ['Courses'],
        }),

        /** 📋 Get all courses with filters */
        getAllCourses: builder.query({
            query: (params) => ({
                url: 'courses',
                params: {
                    page: params?.page || 1,
                    limit: params?.limit || 10,
                    search: params?.search,
                    category: params?.category,
                    level: params?.level,
                    language: params?.language,
                    priceMin: params?.priceMin,
                    priceMax: params?.priceMax,
                    isFree: params?.isFree,
                    hasCertificate: params?.hasCertificate,
                    instructor: params?.instructor,
                    status: 'all',
                    sort: params?.sort || '-createdAt',
                },
            }),
            providesTags: (result) =>
                result
                    ? [
                        ...result.data?.courses?.map(({ _id }) => ({ type: 'Courses', id: _id })),
                        { type: 'Courses', id: 'LIST' },
                    ]
                    : [{ type: 'Courses', id: 'LIST' }],
        }),

        /** 📖 Get single course by ID */
        getCourse: builder.query({
            query: (id) => `courses/${id}`,
            providesTags: (result, error, id) => [{ type: 'Courses', id }],
        }),

        /** ✏️ Update course */
        updateCourse: builder.mutation({
            query: ({ id, ...data }) => ({
                url: `courses/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Courses', id },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        /** 🗑️ Delete course (soft delete/archive) */
        deleteCourse: builder.mutation({
            query: ({ id, permanent }) => ({
                url: `courses/${id}`,
                method: 'DELETE',
                params: { permanent },
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Courses', id },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        /** 📢 Publish course */
        publishCourse: builder.mutation({
            query: (id) => ({
                url: `courses/${id}/publish`,
                method: 'PATCH',
            }),
            invalidatesTags: (result, error, id) => [
                { type: 'Courses', id },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        /** 👤 Get my created courses */
        getMyCourses: builder.query({
            query: (params) => ({
                url: 'courses/my/list',
                params: {
                    page: params?.page || 1,
                    limit: params?.limit || 10,
                    status: params?.status,
                },
            }),
            providesTags: ['Courses'],
        }),

        /** 📊 Get course statistics */
        getCourseStats: builder.query({
            query: (id) => `courses/${id}/stats`,
            providesTags: (result, error, id) => [{ type: 'Courses', id }],
        }),

        // ============ 📦 MODULE ENDPOINTS ============

        /** ✨ Add module to course */
        addModule: builder.mutation({
            query: ({ courseId, ...moduleData }) => ({
                url: `courses/${courseId}/modules`,
                method: 'POST',
                body: moduleData,
            }),
            invalidatesTags: (result, error, { courseId }) => [
                { type: 'Courses', id: courseId },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        /** 📋 Get all modules of a course */
        getModules: builder.query({
            query: (courseId) => `courses/${courseId}/modules`,
            providesTags: ['Modules'],
        }),

        /** 📖 Get single module */
        getModule: builder.query({
            query: (id) => `modules/${id}`,
            providesTags: (result, error, id) => [{ type: 'Modules', id }],
        }),

        /** ✏️ Update module */
        updateModule: builder.mutation({
            query: ({ id, ...data }) => ({
                url: `modules/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Modules', id },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        /** 🗑️ Delete module */
        deleteModule: builder.mutation({
            query: (id) => ({
                url: `modules/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (result, error, id) => [
                { type: 'Modules', id },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        /** 🔄 Reorder modules */
        reorderModules: builder.mutation({
            query: ({ courseId, moduleOrders }) => ({
                url: `courses/${courseId}/reorder-modules`,
                method: 'PATCH',
                body: { moduleOrders },
            }),
            invalidatesTags: (result, error, { courseId }) => [
                { type: 'Courses', id: courseId },
            ],
        }),

        // ============ 📝 LESSON ENDPOINTS ============

        /** ✨ Add lesson to module */
        addLesson: builder.mutation({
            query: ({ moduleId, ...lessonData }) => ({
                url: `modules/${moduleId}/lessons`,
                method: 'POST',
                body: lessonData,
            }),
            invalidatesTags: (result, error, { moduleId }) => [
                { type: 'Modules', id: moduleId },
                { type: 'Courses', id: 'LIST' },
            ],
        }),

        /** 📋 Get all lessons of a module */
        getLessons: builder.query({
            query: (moduleId) => `modules/${moduleId}/lessons`,
            providesTags: ['Lessons'],
        }),

        /** 📖 Get single lesson */
        getLesson: builder.query({
            query: (id) => `lessons/${id}`,
            providesTags: (result, error, id) => [{ type: 'Lessons', id }],
        }),

        /** ✏️ Update lesson */
        updateLesson: builder.mutation({
            query: ({ id, ...data }) => ({
                url: `lessons/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Lessons', id },
                { type: 'Modules', id: 'LIST' },
            ],
        }),

        /** 🗑️ Delete lesson */
        deleteLesson: builder.mutation({
            query: (id) => ({
                url: `lessons/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (result, error, id) => [
                { type: 'Lessons', id },
                { type: 'Modules', id: 'LIST' },
            ],
        }),

        /** 🔄 Reorder lessons */
        reorderLessons: builder.mutation({
            query: ({ moduleId, lessonOrders }) => ({
                url: `modules/${moduleId}/reorder-lessons`,
                method: 'PATCH',
                body: { lessonOrders },
            }),
            invalidatesTags: (result, error, { moduleId }) => [
                { type: 'Modules', id: moduleId },
            ],
        }),

        // ============ 📁 CATEGORY ENDPOINTS ============

        /** ✨ Create new category */
        createCategory: builder.mutation({
            query: (categoryData) => ({
                url: 'categories',
                method: 'POST',
                body: categoryData,
            }),
            invalidatesTags: ['Categories'],
        }),

        /** 📋 Get all categories with filters */
        getAllCategories: builder.query({
            query: (params) => ({
                url: 'categories',
                params: {
                    page: params?.page || 1,
                    limit: params?.limit || 50,
                    search: params?.search,
                    isActive: params?.isActive,
                    isFeatured: params?.isFeatured,
                    parent: params?.parent,
                },
            }),
            providesTags: (result) =>
                result
                    ? [
                        ...result.data?.categories?.map(({ _id }) => ({ type: 'Categories', id: _id })),
                        { type: 'Categories', id: 'LIST' },
                    ]
                    : [{ type: 'Categories', id: 'LIST' }],
        }),

        /** 🌳 Get category tree (hierarchical) */
        getCategoryTree: builder.query({
            query: () => 'categories/tree',
            providesTags: ['Categories'],
        }),

        /** 📖 Get single category by ID */
        getCategory: builder.query({
            query: (id) => `categories/${id}`,
            providesTags: (result, error, id) => [{ type: 'Categories', id }],
        }),

        /** ✏️ Update category */
        updateCategory: builder.mutation({
            query: ({ id, ...data }) => ({
                url: `categories/${id}`,
                method: 'PATCH',
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [
                { type: 'Categories', id },
                { type: 'Categories', id: 'LIST' },
            ],
        }),

        /** 🗑️ Delete category */
        deleteCategory: builder.mutation({
            query: (id) => ({
                url: `categories/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: (result, error, id) => [
                { type: 'Categories', id },
                { type: 'Categories', id: 'LIST' },
            ],
        }),

        /** 📊 Get category statistics */
        getCategoryStats: builder.query({
            query: () => 'categories/stats',
            providesTags: ['Categories'],
        }),

        /** 🔄 Bulk update categories (order, status) */
        bulkUpdateCategories: builder.mutation({
            query: (updates) => ({
                url: 'categories/bulk/update',
                method: 'POST',
                body: { updates },
            }),
            invalidatesTags: ['Categories'],
        }),

        /** ⭐ Toggle category featured status */
        toggleCategoryFeatured: builder.mutation({
            query: (id) => ({
                url: `categories/${id}/toggle-featured`,
                method: 'PATCH',
            }),
            invalidatesTags: (result, error, id) => [
                { type: 'Categories', id },
                { type: 'Categories', id: 'LIST' },
            ],
        }),

        /** 🔄 Toggle category active status */
        toggleCategoryStatus: builder.mutation({
            query: (id) => ({
                url: `categories/${id}/toggle-status`,
                method: 'PATCH',
            }),
            invalidatesTags: (result, error, id) => [
                { type: 'Categories', id },
                { type: 'Categories', id: 'LIST' },
            ],
        }),

        /** 👤 Get my created courses */
        getMyCourses: builder.query({
            query: () => "courses/my/list",
            providesTags: ["Courses"],
        }),

        // ==================== 📝 QUIZZES ====================

        /** ✨ Create new quiz (Requires permission) */
        createQuiz: builder.mutation({
            query: (quizData) => ({
                url: "quizzes",
                method: "POST",
                body: quizData,
            }),
            invalidatesTags: ["Quizzes"],
        }),

        /** 📋 Get all published quizzes */
        getAllQuizzes: builder.query({
            query: () => "quizzes",
            providesTags: ["Quizzes"],
        }),

        /** 📖 Get single quiz */
        getQuiz: builder.query({
            query: (id) => `quizzes/${id}`,
            providesTags: (result, error, id) => [{ type: "Quizzes", id }],
        }),

        /** ✅ Submit quiz answers */
        submitQuiz: builder.mutation({
            query: ({ id, answers }) => ({
                url: `quizzes/${id}/submit`,
                method: "POST",
                body: { answers },
            }),
            invalidatesTags: (result, error, { id }) => [{ type: "Quizzes", id }],
        }),

        /** ✏️ Update quiz */
        updateQuiz: builder.mutation({
            query: ({ id, ...data }) => ({
                url: `quizzes/${id}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [{ type: "Quizzes", id }],
        }),

        /** 🗑️ Delete quiz */
        deleteQuiz: builder.mutation({
            query: (id) => ({
                url: `quizzes/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Quizzes"],
        }),

        /** 👤 Get my created quizzes */
        getMyQuizzes: builder.query({
            query: () => "quizzes/my/list",
            providesTags: ["Quizzes"],
        }),

        // ==================== 💰 PLANS ====================

        /** ✨ Create new plan (Requires permission) */
        createPlan: builder.mutation({
            query: (planData) => ({
                url: "plans",
                method: "POST",
                body: planData,
            }),
            invalidatesTags: ["Plans"],
        }),

        /** 📋 Get all active plans */
        getAllPlans: builder.query({
            query: () => "plans",
            providesTags: ["Plans"],
        }),

        /** 📖 Get single plan */
        getPlan: builder.query({
            query: (id) => `plans/${id}`,
            providesTags: (result, error, id) => [{ type: "Plans", id }],
        }),

        /** ✏️ Update plan */
        updatePlan: builder.mutation({
            query: ({ id, ...data }) => ({
                url: `plans/${id}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: (result, error, { id }) => [{ type: "Plans", id }],
        }),

        /** 🗑️ Delete plan */
        deletePlan: builder.mutation({
            query: (id) => ({
                url: `plans/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Plans"],
        }),

        // ==================== 📊 ENROLLMENTS ====================

        /** 💳 Purchase a plan */
        purchasePlan: builder.mutation({
            query: ({ planId }) => ({
                url: "enrollments/purchase-plan",
                method: "POST",
                body: { planId },
            }),
            invalidatesTags: ["Enrollments", "Profile"],
        }),

        /** 🎓 Access a course (must have active plan) */
        accessCourse: builder.mutation({
            query: ({ courseId }) => ({
                url: "enrollments/access-course",
                method: "POST",
                body: { courseId },
            }),
            invalidatesTags: ["Enrollments", "Courses"],
        }),

        /** 📚 Get my enrolled courses */
        getMyEnrolledCourses: builder.query({
            query: () => "enrollments/my-courses",
            providesTags: ["Enrollments", "Courses"],
        }),

        /** 📊 Get my purchased plans */
        getMyPlans: builder.query({
            query: () => "enrollments/my-plans",
            providesTags: ["Enrollments", "Plans"],
        }),

        /** 📈 Update course progress */
        updateProgress: builder.mutation({
            query: ({ courseId, moduleIndex, lessonIndex }) => ({
                url: "enrollments/progress",
                method: "PATCH",
                body: { courseId, moduleIndex, lessonIndex },
            }),
            invalidatesTags: ["Enrollments"],
        }),

        // ==================== 📋 DASHBOARD ====================

        /** 📊 Get admin dashboard stats */
        getAdminDashboard: builder.query({
            query: () => "dashboard/admin",
            providesTags: ["Users", "Courses", "Plans", "Enrollments"],
        }),

        /** 📊 Get instructor dashboard stats */
        getInstructorDashboard: builder.query({
            query: () => "dashboard/instructor",
            providesTags: ["Courses", "Quizzes", "Enrollments"],
        }),

        /** 📊 Get student dashboard stats */
        getStudentDashboard: builder.query({
            query: () => "dashboard/student",
            providesTags: ["Enrollments", "Courses", "Profile"],
        }),

        // ==================== 📁 FILE UPLOADS ====================

        /** 🖼️ Upload course thumbnail */
        uploadThumbnail: builder.mutation({
            query: (formData) => ({
                url: "upload/thumbnail",
                method: "POST",
                body: formData,
            }),
            invalidatesTags: ["Courses"],
        }),

        /** 🎬 Upload course video */
        uploadVideo: builder.mutation({
            query: (formData) => ({
                url: "upload/video",
                method: "POST",
                body: formData,
            }),
            invalidatesTags: ["Courses"],
        }),

        /** 📄 Upload assignment file */
        uploadFile: builder.mutation({
            query: (formData) => ({
                url: "upload/file",
                method: "POST",
                body: formData,
            }),
        }),

        /** 👤 Get Query of User */
        QueryData: builder.query({
            query: () => "contact",
            providesTags: ["Profile"],
        }),
    }),
});

// ==================== 🎯 EXPORT HOOKS ====================

export const {
    // 🔐 Auth
    useRegisterMutation,
    useLoginMutation,
    useGetMeQuery,

    // 🔐 Permissions
    useCreatePermissionMutation,
    useGetAllPermissionsQuery,
    useGetPermissionsByModuleQuery,
    useGetModulesWithPermissionsQuery,
    useUpdatePermissionMutation,
    useDeletePermissionMutation,

    // 👥 Roles
    useCreateRoleMutation,
    useGetAllRolesQuery,
    useGetRoleSummaryQuery,
    useGetRoleQuery,
    useUpdateRolePermissionsMutation,
    useDeleteRoleMutation,

    // 👥 ADMIN
    useCreateAdminManagerMutation,
    useGetAllAdminsManagersQuery,
    useGetUserPermissionsQuery,
    useAssignUserPermissionsMutation,
    useCheckUserPermissionQuery,


    // 👥 Users - COMPLETE CRUD (14 endpoints)
    useGetAllUsersQuery,
    useGetUserByIdQuery,
    useUpdateUserMutation,
    useDeleteUserMutation,
    usePermanentDeleteUserMutation,
    useToggleUserStatusMutation,
    useGetUserStatsQuery,
    useSearchUsersQuery,
    useGetAllStudentsQuery,

    // 📚 Courses
    useCreateCourseMutation,
    useGetAllCoursesQuery,
    useGetCourseQuery,
    useUpdateCourseMutation,
    useDeleteCourseMutation,
    usePublishCourseMutation,
    useGetMyCoursesQuery,
    useGetCourseStatsQuery,




    // ============ MODULE EXPORTS ============
    useAddModuleMutation,
    useGetModulesQuery,
    useGetModuleQuery,
    useUpdateModuleMutation,
    useDeleteModuleMutation,
    useReorderModulesMutation,

    // ============ LESSON EXPORTS ============
    useAddLessonMutation,
    useGetLessonsQuery,
    useGetLessonQuery,
    useUpdateLessonMutation,
    useDeleteLessonMutation,
    useReorderLessonsMutation,

    // ============ CATEGORY EXPORTS ============
    useCreateCategoryMutation,
    useGetAllCategoriesQuery,
    useGetCategoryTreeQuery,
    useGetCategoryQuery,
    useUpdateCategoryMutation,
    useDeleteCategoryMutation,
    useGetCategoryStatsQuery,
    useBulkUpdateCategoriesMutation,
    useToggleCategoryFeaturedMutation,
    useToggleCategoryStatusMutation,

    // 📝 Quizzes
    useCreateQuizMutation,
    useGetAllQuizzesQuery,
    useGetQuizQuery,
    useSubmitQuizMutation,
    useUpdateQuizMutation,
    useDeleteQuizMutation,
    useGetMyQuizzesQuery,

    // 💰 Plans
    useCreatePlanMutation,
    useGetAllPlansQuery,
    useGetPlanQuery,
    useUpdatePlanMutation,
    useDeletePlanMutation,

    // 📊 Enrollments
    usePurchasePlanMutation,
    useAccessCourseMutation,
    useGetMyEnrolledCoursesQuery,
    useGetMyPlansQuery,
    useUpdateProgressMutation,

    // 📋 Dashboard
    useGetAdminDashboardQuery,
    useGetInstructorDashboardQuery,
    useGetStudentDashboardQuery,

    // 📁 File Uploads
    useUploadThumbnailMutation,
    useUploadVideoMutation,
    useUploadFileMutation,

    // Query


    useQueryDataQuery
} = api;