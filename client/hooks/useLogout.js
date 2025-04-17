// This hook is used to handle user logout functionality
export const useLogout = () => {
    const logout = (dispatch) => {
        // remove user from local storage
        localStorage.removeItem("user");
        // dispatch logout action
        dispatch({ type: "LOGOUT" });
    }
    return { logout };
}