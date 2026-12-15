const BASE_URL = "http://localhost:5000/api/auth";

const ApiUrl = {
  BASE_URL,
  REGISTER_USERS: `${BASE_URL}/register`,
  LOGIN_USERS: `${BASE_URL}/login`,
  GET_PROFILE: `${BASE_URL}/profile`,
  UPDATE_PROFILE: `${BASE_URL}/profile`,
  CHANGE_PASSWORD: `${BASE_URL}/password`,
};

export default ApiUrl;