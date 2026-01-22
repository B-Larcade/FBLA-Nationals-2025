import { createClient } from '@supabase/supabase-js';
import firebase from 'firebase/app';
import 'firebase/auth';

// Initialize Firebase (replace with your Firebase config)
const firebaseConfig = {
  apiKey: "AIzaSyDFLJVLlXKilJJ4i7OJ1ny79hULq6r7bdI",
  authDomain: "fbla-project-1.firebaseapp.com",
  databaseURL: "https://fbla-project-1-default-rtdb.firebaseio.com",
  projectId: "fbla-project-1",
  storageBucket: "fbla-project-1.firebasestorage.app",
  messagingSenderId: "418470677647",
  appId: "1:418470677647:web:47bbc854347a6f317734fa",
  measurementId: "G-9HS0FSG355",
};
firebase.initializeApp(firebaseConfig);

// Initialize Supabase client
const supabase = createClient(
  "https://qrsfiwukhbabeinqpqye.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFyc2Zpd3VraGJhYmVpbnFwcXllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg1NDEyODMsImV4cCI6MjA2NDExNzI4M30.5S60Z6dyjiPI0pxIkR9-s9ga4sGx2XcIqrqpshYa8aU",
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  }
);

// Function to set Firebase JWT in Supabase headers
async function setSupabaseAuthToken() {
  const user = firebase.auth().currentUser;
  if (user) {
    const token = await user.getIdToken();
    supabase.auth.setAuth(token);
  } else {
    supabase.auth.setAuth(null);
  }
}

// Handle Firebase auth state changes
firebase.auth().onAuthStateChanged(async (user) => {
  await setSupabaseAuthToken();
  if (user) {
    console.log('User signed in:', user.email);
  } else {
    console.log('No user signed in');
  }
});

// Example: Sign in with Firebase (email/password)
async function signIn(email, password) {
  try {
    await firebase.auth().signInWithEmailAndPassword(email, password);
    console.log('Signed in successfully');
  } catch (error) {
    console.error('Sign-in error:', error.message);
  }
}

// Example: Sign out
async function signOut() {
  try {
    await firebase.auth().signOut();
    console.log('Signed out successfully');
  } catch (error) {
    console.error('Sign-out error:', error.message);
  }
}

// Example: Query the pfs table
async function getUserProfile() {
  try {
    const { data, error } = await supabase
      .from('pfs')
      .select('id, created_at, email, pinned_jobs, applied_jobs')
      .eq('email', firebase.auth().currentUser?.email);
    if (error) throw error;
    console.log('User profile:', data);
    return data;
  } catch (error) {
    console.error('Error fetching profile:', error.message);
    return null;
  }
}

// Example: Insert or update pinned jobs
async function updatePinnedJobs(jobIds) {
  try {
    const user = firebase.auth().currentUser;
    if (!user) throw new Error('No user signed in');
    
    const { data: existingProfile, error: fetchError } = await supabase
      .from('pfs')
      .select('id')
      .eq('email', user.email)
      .single();
    
    if (fetchError && fetchError.code !== 'PGRST116') throw fetchError;
    
    if (existingProfile) {
      // Update existing profile
      const { data, error } = await supabase
        .from('pfs')
        .update({ pinned_jobs: jobIds })
        .eq('email', user.email)
        .select();
      if (error) throw error;
      console.log('Updated pinned jobs:', data);
      return data;
    } else {
      // Insert new profile
      const { data, error } = await supabase
        .from('pfs')
        .insert({ email: user.email, pinned_jobs: jobIds })
        .select();
      if (error) throw error;
      console.log('Created profile with pinned jobs:', data);
      return data;
    }
  } catch (error) {
    console.error('Error updating pinned jobs:', error.message);
    return null;
  }
}

// Example: Upload a file to jobfiles bucket
async function uploadJobFile(file, fileName) {
  try {
    const user = firebase.auth().currentUser;
    if (!user) throw new Error('No user signed in');
    
    const filePath = `user_files/${user.uid}/${fileName}`;
    const { data, error } = await supabase.storage
      .from('jobfiles')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      });
    if (error) throw error;
    console.log('File uploaded:', data);
    return data;
  } catch (error) {
    console.error('Error uploading file:', error.message);
    return null;
  }
}

// Example: Download a file from jobfiles bucket
async function downloadJobFile(fileName) {
  try {
    const user = firebase.auth().currentUser;
    if (!user) throw new Error('No user signed in');
    
    const filePath = `user_files/${user.uid}/${fileName}`;
    const { data, error } = await supabase.storage
      .from('jobfiles')
      .download(filePath);
    if (error) throw error;
    console.log('File downloaded:', data);
    return data;
  } catch (error) {
    console.error('Error downloading file:', error.message);
    return null;
  }
}

// Example: List files in jobfiles bucket
async function listJobFiles() {
  try {
    const user = firebase.auth().currentUser;
    if (!user) throw new Error('No user signed in');
    
    const { data, error } = await supabase.storage
      .from('jobfiles')
      .list(`user_files/${user.uid}`);
    if (error) throw error;
    console.log('Files listed:', data);
    return data;
  } catch (error) {
    console.error('Error listing files:', error.message);
    return null;
  }
}

// Example: Delete a file from jobfiles bucket
async function deleteJobFile(fileName) {
  try {
    const user = firebase.auth().currentUser;
    if (!user) throw new Error('No user signed in');
    
    const filePath = `user_files/${user.uid}/${fileName}`;
    const { data, error } = await supabase.storage
      .from('jobfiles')
      .remove([filePath]);
    if (error) throw error;
    console.log('File deleted:', data);
    return data;
  } catch (error) {
    console.error('Error deleting file:', error.message);
    return null;
  }
}

// Example usage
async function main() {
  // Sign in
  await signIn('user@example.com', 'password123');
  
  // Fetch user profile
  await getUserProfile();
  
  // Update pinned jobs
  await updatePinnedJobs(['job1', 'job2']);
  
  // Upload a file
  const file = new File(['Hello, World!'], 'example.txt', { type: 'text/plain' });
  await uploadJobFile(file, 'example.txt');
  
  // List files
  await listJobFiles();
  
  // Download a file
  await downloadJobFile('example.txt');
  
  // Delete a file
  await deleteJobFile('example.txt');
  
  // Sign out
  await signOut();
}

// Run example
main().catch(console.error);