import React from "react";
import { Navigate } from "react-router-dom";
import { useGetMeQuery } from "../Redux/api";

function AuthRoute({ children }) {
    const { data, isLoading, isError } = useGetMeQuery();

    if (isLoading) return <div>Loading...</div>;

    if (isError || !data) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

export default AuthRoute;
