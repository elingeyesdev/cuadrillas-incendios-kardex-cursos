
import api from './Api';


const CoursesService = {

    getCourseDetails: async (courseId) => {
        try {
            console.log('Fetching all courses to find details for:', courseId);
            // Reuse fetchCourses which hits /v1/cursos
            const allCourses = await CoursesService.fetchCourses();

            // Find the specific course
            const course = allCourses.find(c => c.id === courseId);

            if (!course) {
                throw new Error('Course not found in the list');
            }

            return course;
        } catch (error) {
            console.error('Error fetching course details:', error);
            throw error;
        }
    },

    /**
     * Get user progress for a course
     * Endpoint: /api/cursos/{id}/progress (Authenticated, NO v1)
     */
    getCourseProgress: async (courseId) => {
        try {
            const response = await api.get(`/cursos/${courseId}/progress`);
            return response.data;
        } catch (error) {
            console.error('Error fetching course progress:', error);
            throw error;
        }
    },

    /**
     * Mark a stage as completed
     * Endpoint: /api/cursos/{id}/stages/{stageId}/complete (Authenticated, NO v1)
     */
    completeStage: async (courseId, stageId) => {
        try {
            const response = await api.post(`/cursos/${courseId}/stages/${stageId}/complete`);
            return response.data;
        } catch (error) {
            console.error('Error completing stage:', error);
            throw error;
        }
    },

    /**
     * Fetch all courses from the API
     * Endpoint: /api/v1/cursos (Public, v1)
     * @returns {Promise<Array>} Array of course objects
     */
    fetchCourses: async () => {
        try {
            const response = await api.get('/v1/cursos');
            return response.data;
        } catch (error) {
            console.error('Error fetching courses:', error);
            throw error;
        }
    },

    /**
     * Register a user for a course
     * Endpoint: /api/cursos/{id}/inscribirme (Authenticated, NO v1)
     * @param {string} courseId - The ID of the course to register for
     * @param {object} userData - User data (nombre, apellido, edad)
     * @returns {Promise<object>} Updated course object
     */
    registerForCourse: async (courseId, userData) => {
        try {
            const response = await api.post(`/cursos/${courseId}/inscribirme`, userData);
            return { success: true, data: response.data };
        } catch (error) {
            // Check if error is 'already enrolled'
            if (error.response && error.response.status === 400 && error.response.data && error.response.data.message && error.response.data.message.includes('Ya estás inscrito')) {
                return { success: false, alreadyEnrolled: true };
            }
            console.error('Error registering for course:', error);
            throw error;
        }
    },

    /**
     * Check if the current user is enrolled in a course
     * Endpoint: /api/cursos/{id}/inscripcion (Authenticated, NO v1)
     * @param {string} courseId - The ID of the course
     * @returns {Promise<boolean>} true if enrolled, false otherwise
     */
    isUserEnrolled: async (courseId) => {
        try {
            // Check if user is logged in first (guest users don't have enrollment)
            const token = await import('@react-native-async-storage/async-storage').then(m => m.default.getItem('auth_token'));
            if (!token) {
                // Guest user - not enrolled, return false silently
                return false;
            }

            const response = await api.get(`/cursos/${courseId}/inscripcion`);
            return response.data.inscrito === true;
        } catch (error) {
            // Only log error if user is authenticated (unexpected error)
            const token = await import('@react-native-async-storage/async-storage').then(m => m.default.getItem('auth_token'));
            if (token) {
                console.error('Error checking enrollment status:', error);
            }
            return false;
        }
    },
};

export default CoursesService;
