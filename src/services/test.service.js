import api from './api';

const testApiKey = async (apiKey) => {
    // We need to bypass the default auth interceptor for this specific call
    // because we are testing the API key logic, not the JWT user logic.
    // Although the TestController doesn't seem to enforce JWT in the code I saw,
    // it doesn't hurt. However, looking at SecurityConfig, /api/** might be authenticated?
    // checking SecurityConfig... .anyRequest().authenticated()
    // Wait, TestApiController is under /api/test. 
    // SecurityConfig says:
    // .requestMatchers("/auth/**", ...).permitAll()
    // .requestMatchers("/admin/**").hasRole("ADMIN")
    // .requestMatchers("/client/**").hasAnyRole("ADMIN", "USER")
    // .anyRequest().authenticated()

    // So /api/test requires Authentication (JWT) AND the X-API-KEY.
    // The user must be logged in to test the API key? 
    // Actually, usually an API Key is for external clients (machine-to-machine).
    // If the TestController is meant to simulate an external client, it probably shouldn't require JWT.
    // But if I look at SecurityConfig again:
    // It does NOT explicitly permit /api/test. So it requires JWT.
    // This seems like a design choice or oversight in the backend. 
    // For a "Rate Limiter" project, usually the API Key *is* the authentication for that endpoint.
    // I will proceed assuming we send the JWT *and* the API Key.

    const response = await api.get('/api/test', {
        headers: {
            'X-API-KEY': apiKey
        }
    });
    return response.data;
};

const testService = {
    testApiKey
};

export default testService;
