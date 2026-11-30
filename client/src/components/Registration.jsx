import React, { useState } from 'react';
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Registration({onLogin}) {
    const [fname, setFirstName] = useState("");
    const [lname, setLastName] = useState("");
     
    const [email, setEmail]= useState("");
    const [password, setPassword] =useState("");
    const [confirmPass, setConfirmPass] = useState("")
    // Tracks whether the registration request is processing.
    const [isLoading, setIsLoading] = useState(false);

    // Stores a successful registration message.
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");
    const { login } = useAuth();
    const navigate = useNavigate(); 


    const handleSignUp = async (e) => {

        // Prevent the browser from refreshing.
        e.preventDefault();

        if (isLoading) return;

        // Clear previous feedback.
        setError("");
        setSuccess("");

        // Validate first and last names.
        if (!fname.trim() || !lname.trim()) {
            setError("Please enter your first and last name.");
            return;
        }

        // Validate password length.
        if ([...password].length < 10) {
            setError("Password must be at least 10 characters.");
            return;
        }

        // Check bcrypt's maximum supported password length.
        if (new TextEncoder().encode(password).length > 72) {
            setError("Password must not exceed 72 bytes.");
            return;
        }

        // Confirm that both passwords match.
        if (password !== confirmPass) {
            setError("Passwords do not match.");
            return;
        }

        setIsLoading(true);

        try {

            // Send registration information to Express.
            const response = await fetch(
                `${import.meta.env.VITE_API_URL}/auth/register`,
                {
                    method: "POST",

                    credentials: "include",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        fname: fname,
                        lname: lname,
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            // Handle unsuccessful registration.
            if (!response.ok) {

                setError(data.message || "Registration failed.");
                return;
            }

            // Automatically log in after successful registration.
            try {

                await login(email, password);

                // Clear sensitive information from state.
                setPassword("");
                setConfirmPass("");

                // Navigate to the dashboard.
                navigate("/dashboard", { replace: true });

            } catch (loginError) {

                // The account exists even if automatic login failed.
                setSuccess(
                    "Account created! Please log in manually."
                );

                setPassword("");
                setConfirmPass("");
            }

        } catch (error) {

            setError(
                "Unable to complete registration. Please try again."
            );

        } finally {

            setIsLoading(false);
        }
    };


  return (
    
        <div className='w-4/5 min-h-5/6 rounded-2xl bg-lightc flex flex-col  items-center shadow-2xl p-5'>

                <h1 className='font-impact text-4xl text-borange p-2 text-center'>Sign Up</h1>

                <p className='text-bold tracking-wide wr text-center p-1 '>Create your CampusKitchen account.</p>


               
                    <form onSubmit={handleSignUp} className='w-full flex flex-col gap-2 ' >
                            <div className='flex gap-4 items-center' >
                                <label htmlFor="fname" >First:</label>

                                <input type="text" id='fname' typeof='fname' placeholder='John' value={fname} onChange={(e) => setFirstName(e.target.value)} required 
                                className="w-full bg-lightc text-darkbr rounded-md
                                            px-4 py-3 outline-1 focus:ring-2 focus:ring-amber-500"/>
                            

                                <label htmlFor="lname">Last:</label>

                                <input type="text" id='lname'  typeof='lname' placeholder='Doe' value={lname} onChange={(e) => setLastName(e.target.value)} required
                                className="w-full bg-lightc text-darkbr rounded-md
                                            px-4 py-3 outline-1 focus:ring-2 focus:ring-amber-500"/>
                            </div>


                            <label htmlFor="email" >Email:</label>

                            <input type="text" id='email' typeof='email' placeholder='Enter your Email' value={email} onChange={(e) => setEmail(e.target.value)} required 
                            className="w-full bg-lightc text-darkbr rounded-md
                                        px-4 py-3 outline-1 focus:ring-2 focus:ring-amber-500"/>
                         

                            <label htmlFor="password">Password:</label>

                            <input type="password" id='password'   placeholder='Enter your password' value={password} onChange={(e) => setPassword(e.target.value)} required
                            className="w-full bg-lightc text-darkbr rounded-md
                                        px-4 py-3 outline-1 focus:ring-2 focus:ring-amber-500"/>
                                            <label htmlFor="password">Password:</label>

                            <input type="password" id='confirmPass'  placeholder='Confirm your password' value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} required
                            className="w-full bg-lightc text-darkbr rounded-md
                                        px-4 py-3 outline-1 focus:ring-2 focus:ring-amber-500"/>
                            {/* Display registration errors. */}
                            {error && (
                                <p role="alert" className="text-red-600 text-sm">
                                    {error}
                                </p>
                            )}

                            {/* Display successful registration feedback. */}
                            {success && (
                                <p role="status" className="text-green-700 text-sm">
                                    {success}
                                </p>
                            )}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="bg-borange text-lightc font-semibold
                                        rounded-md py-3 mt-2 cursor-pointer
                                        hover:bg-darkbr transition-colors
                                        disabled:opacity-50
                                        disabled:cursor-not-allowed"
                            >
                                {isLoading ? "Creating account..." : "Sign Up"}
                            </button>


                       
                    </form>
                    <p className='py-3 text-center'> Already have an account?{' '}     
                        <button type='button' onClick={onLogin} className='underline'> Log in </button>
                    </p>
        
                


            </div>

       
  

    
  )
}
