import React from "react";
import { useQueryDataQuery } from "../Redux/api";
import "../style/Querry.css";

function Querry() {
    const { data, isLoading, isError } = useQueryDataQuery();

    if (isLoading) {
        return (
            <div className="container mt-5 text-center">
                <h4>Loading queries...</h4>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="container mt-5 text-center text-danger">
                <h4>Something went wrong ❌</h4>
            </div>
        );
    }

    const queries = data?.data || [];

    return (
        <div className="query-page">
            <h3 className="mb-4">Contact Queries</h3>

            {queries.length === 0 ? (
                <div className="alert alert-info">No queries found</div>
            ) : (
                <div className="table-responsive">
                    <table className="table table-bordered table-hover">
                        <thead className="table-dark">
                            <tr>
                                <th>#</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Query Type</th>
                                <th>Message</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {queries.map((item, index) => (
                                <tr key={item._id}>
                                    <td>{index + 1}</td>
                                    <td>
                                        {item.firstName} {item.lastName}
                                    </td>
                                    <td>{item.email}</td>
                                    <td>{item.phone || "—"}</td>
                                    <td>
                                        <span className="badge bg-primary text-capitalize">
                                            {item.queryType}
                                        </span>
                                    </td>
                                    <td style={{ maxWidth: "200px" }}>
                                        {item.message.length > 50
                                            ? item.message.slice(0, 50) + "..."
                                            : item.message}
                                    </td>
                                    <td>
                                        {new Date(item.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default Querry;