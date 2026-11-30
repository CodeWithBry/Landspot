import axios from "axios";

export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message = axios.isAxiosError(error) ? error.response?.data?.mess : "";
        const status = error.response?.status;
        if (
            (status === 401 || status == 400) &&
            message == "jwt expired"
        ) {
            window.location.href = "/login";
        }

        return Promise.reject(error);
    }
);