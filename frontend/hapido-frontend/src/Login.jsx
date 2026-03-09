import { useState } from "react";

function Login({ onLogin }) {
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");

  const sendOtp = () => {
    if (phone.length === 10) {
      const fakeOtp = Math.floor(1000 + Math.random() * 9000).toString();
      setGeneratedOtp(fakeOtp);
      setOtpSent(true);
      alert("Your OTP is: " + fakeOtp); // demo purpose
    } else {
      alert("Enter valid 10-digit mobile number");
    }
  };

  const verifyOtp = () => {
    if (otp === generatedOtp) {
      onLogin();
    } else {
      alert("Invalid OTP");
    }
  };

  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>Hapido Login</h1>
      <p>OTP-based secure access</p>

      {!otpSent ? (
        <>
          <input
            type="text"
            placeholder="Enter Mobile Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={{ padding: "10px", width: "250px" }}
          />
          <br /><br />
          <button onClick={sendOtp}>Send OTP</button>
        </>
      ) : (
        <>
          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            style={{ padding: "10px", width: "250px" }}
          />
          <br /><br />
          <button onClick={verifyOtp}>Verify OTP</button>
        </>
      )}
    </div>
  );
}

export default Login;
