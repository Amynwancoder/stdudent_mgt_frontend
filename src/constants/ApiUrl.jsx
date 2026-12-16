
// const BASE_URL = "http://localhost:5000/api/auth";
const BASE_URL = "https://stdudent-mgt-portal-api.vercel.app/api/auth";

const ApiUrl = {
  BASE_URL,

  // AUTHENTICATION
  REGISTER_USERS: `${BASE_URL}/register`,
  LOGIN_USERS: `${BASE_URL}/login`,
  GET_PROFILE: `${BASE_URL}/profile`,
  UPDATE_PROFILE: `${BASE_URL}/profile`,
  CHANGE_PASSWORD: `${BASE_URL}/password`,

  // CLASSES
  CLASSES: `${BASE_URL}/classes`,
  TEACHERS_LIST: `${BASE_URL}/classes/teachers/list`,

  // SUBJECTS
  SUBJECTS: `${BASE_URL}/subjects`,

  // TEACHERS
  TEACHERS: `${BASE_URL}/teachers`,

  // STUDENTS
  STUDENTS: `${BASE_URL}/students`,
  STUDENTS_LIST: `${BASE_URL}/enrollments/students/list`,

  // ENROLLMENTS
  ENROLLMENTS: `${BASE_URL}/enrollments`,

  // EXAMINATION RESULTS
  RESULTS: `${BASE_URL}/results`,

  STUDENT_DASHBOARD: `${BASE_URL}/students`,

  // ADMIN
  ADMIN_REGISTER: `${BASE_URL}/admin/register`,
  ADMIN_LOGIN: `${BASE_URL}/admin/login`,
};

export default ApiUrl;
