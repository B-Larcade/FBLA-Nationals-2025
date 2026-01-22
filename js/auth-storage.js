import { createClient } from '@supabase/supabase-js';
import firebase from 'firebase/app';
import 'firebase/auth';

const firebaseConfig = {
  apiKey: "*",
  authDomain: "*",
  databaseURL: "*",
  projectId: "*",
  storageBucket: "*",
  messagingSenderId: "*",
  appId: "*",
  measurementId: "*",
};
firebase.initializeApp(firebaseConfig);

const supabase = createClient(
  "*",
  "*",
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  }
);

async function setSupabaseAuthToken() {
  const user = firebase.auth().currentUser;
  if (user) {
    const token = await user.getIdToken();
    supabase.auth.setAuth(token);
  } else {
    supabase.auth.setAuth(null);
  }
}

firebase.auth().onAuthStateChanged(async (user) => {
  await setSupabaseAuthToken();
  if (user) {
    console.log('User signed in:', user.email);
  } else {
    console.log('No user signed in');
  }
});

async function signIn(email, password) {
  try {
    await firebase.auth().signInWithEmailAndPassword(email, password);
    console.log('Signed in successfully');
  } catch (error) {
    console.error('Sign-in error:', error.message);
  }
}

async function signOut() {
  try {
    await firebase.auth().signOut();
    console.log('Signed out successfully');
  } catch (error) {
    console.error('Sign-out error:', error.message);
  }
}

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

      const { data, error } = await supabase
        .from('pfs')
        .update({ pinned_jobs: jobIds })
        .eq('email', user.email)
        .select();
      if (error) throw error;
      console.log('Updated pinned jobs:', data);
      return data;
    } else {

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

async function main() {

  await signIn('user@example.com', 'password123');
  

  await getUserProfile();

  await updatePinnedJobs(['job1', 'job2']);

  const file = new File(['Hello, World!'], 'example.txt', { type: 'text/plain' });
  await uploadJobFile(file, 'example.txt');
  
  await listJobFiles();

  await downloadJobFile('example.txt');

  await deleteJobFile('example.txt');

  await signOut();
}

main().catch(console.error);