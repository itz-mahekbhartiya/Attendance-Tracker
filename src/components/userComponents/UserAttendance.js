import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";
import axios from "axios";

export default function UserAttendance({ User_Id }) {
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [renderedAttendance, setRenderedAttendance] = useState([]);
  const [searchFromDate, setSearchFromDate] = useState(new Date("1/1/2000").toLocaleDateString());
  const [searchToDate, setSearchToDate] = useState(
    new Date().toLocaleDateString()
  );
  const [filterStatus, setFilterStatus] = useState("");

  // Fetch employees on component mount
  useEffect(() => {
    const empId = Cookies.get("EmpId"); // Fetches the user_id cookie value
    async function fetchAttendanceHistory(empId) {
      try {
        console.log(empId);
        const response = await axios.get(
          `http://localhost:8000/employee/${empId}/attendance`,
          {},
          { withCredentials: true }
        );
        if (response.data.success) {
          setAttendanceHistory(response.data.data);
          setRenderedAttendance(response.data.data);
          console.log(attendanceHistory)
        } else {
          console.log(response.data.message); // Log message if no data found
        }
      } catch (error) {
        console.error("Error fetching attendance history:", error);
      }
    }

    fetchAttendanceHistory(empId);
  }, []);

  useEffect(() => {
    function statusChange() {
        if(filterStatus === "All"){
            setRenderedAttendance(attendanceHistory);
            return
        }
        setRenderedAttendance(
        attendanceHistory.filter((item) => {
          return item.status === filterStatus;
        })
      );
    }
    statusChange();
  }, [filterStatus]);

  useEffect(() => {
    function dateChange() {
      setRenderedAttendance(
        attendanceHistory.filter((item) => {
          const itemDate = new Date(item.date).getTime();
          const fromDate = new Date(searchFromDate).getTime();
          const toDate = new Date(searchToDate).getTime();
          return itemDate >= fromDate && itemDate <= toDate;
        })
      );
    }
    dateChange();
  }, [searchFromDate, searchToDate]);

  return (
    <div className="bg-gray-300 h-[90vh] flex justify-center items-center px-6">
      <div className="flex justify-center items-center bg-white shadow-2xl rounded-xl p-5">
        <div className="mt-5">
          <h3 className="mb-3 font-extrabold text-xl">Attendance History</h3>
          <label htmlFor="from" className="font-bold">From:</label>
          <input
            id="from"
            type="date"
            className="border p-2 mr-2"
            value={searchFromDate}
            onChange={(e) => setSearchFromDate(e.target.value)}
          />
          <label htmlFor="to" className="font-bold">To:</label>
          <input
            id="to"
            type="date"
            className="border p-2 mr-2"
            value={searchToDate}
            onChange={(e) => setSearchToDate(e.target.value)}
          />
          <br></br>
          <label htmlFor="Status" className="font-bold">Status:</label>
          <select
            id="Status"
            className="border p-2 mr-2 mt-3"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="All">All</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
          </select>

          <table className="table-auto border-collapse border border-gray-500 w-full mt-3">
            <thead>
              <tr>
                <th className="border p-2">Date</th>
                <th className="border p-2">Check In Time</th>
                <th className="border p-2">Check Out Time</th>
                <th className="border p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {renderedAttendance.map((record, index) => (
                <tr key={index}>
                  <td className="border p-2">
                    {new Date(record.date).toLocaleDateString("en-GB")}
                  </td>
                  <td className="border p-2">
                    {record.checkInTime
                      ? new Date(record.checkInTime).toLocaleTimeString()
                      : "N/A"}
                  </td>
                  <td className="border p-2">
                    {record.checkOutTime
                      ? new Date(record.checkOutTime).toLocaleTimeString()
                      : "N/A"}
                  </td>
                  <td className="border p-2">{record.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
