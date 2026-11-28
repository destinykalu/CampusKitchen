import React, { useState } from 'react'

export default function Registration({onLogin}) {
    const [fname, setFirstName] = useState("");
    const [lname, setLastName] = useState("");
     
    const [email, setEmail]= useState("");
    const [password, setPassword] =useState("");
    const [confirmPass, setConfirmPass] = useState("")

    const handleSignUp = (e) => {
        e.preventDefault();
        console.log("Name:", fname, lname);
        console.log("Email", email);
        console.log("password:", password.length > 0)
        console.log("confirmPass:" , confirmPass);
        

    }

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

                                <input type="text" id='lname'  typeof='lname' placeholder='Doe' value={lname} onChange={(e) => setPassword(e.target.value)} required
                                className="w-full bg-lightc text-darkbr rounded-md
                                            px-4 py-3 outline-1 focus:ring-2 focus:ring-amber-500"/>
                            </div>


                            <label htmlFor="email" >Email:</label>

                            <input type="text" id='email' typeof='email' placeholder='Enter your Email' value={email} onChange={(e) => setEmail(e.target.value)} required 
                            className="w-full bg-lightc text-darkbr rounded-md
                                        px-4 py-3 outline-1 focus:ring-2 focus:ring-amber-500"/>
                         

                            <label htmlFor="password">Password:</label>

                            <input type="text" id='password'  typeof='password' placeholder='Enter your password' value={password} onChange={(e) => setPassword(e.target.value)} required
                            className="w-full bg-lightc text-darkbr rounded-md
                                        px-4 py-3 outline-1 focus:ring-2 focus:ring-amber-500"/>
                                            <label htmlFor="password">Password:</label>

                            <input type="text" id='confirmPass'  typeof='confirmPass' placeholder='Confirm your password' value={confirmPass} onChange={(e) => setPassword(e.target.value)} required
                            className="w-full bg-lightc text-darkbr rounded-md
                                        px-4 py-3 outline-1 focus:ring-2 focus:ring-amber-500"/>

                            <button type='submit' 
                            className="bg-borange text-lightc font-semibold
                                rounded-md py-3 mt-2 cursor-pointer 
                                hover:bg-darkbr transition-colors"
                                > 

                                Sign Up
                            </button>


                       
                    </form>
                    <p className='py-3 text-center'> Already have an account?{' '}     
                        <button type='button' onClick={onLogin} className='underline'> Log in </button>
                    </p>
        
                


            </div>

       
  

    
  )
}
