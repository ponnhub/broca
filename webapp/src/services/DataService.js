// Import the functions you need from the SDKs you need
import { faker } from "@faker-js/faker";
import {
    initializeApp
} from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

import {
    getFirestore,
    connectFirestoreEmulator,
    collection,
    getDoc,
    getDocs,
    deleteDoc,
    deleteField,
    doc,
    addDoc,
    setDoc,
    updateDoc,
    arrayUnion,
    query,
    where,
    orderBy,
    FieldPath, 
    limit,
    limitToLast,
    getCountFromServer,
    serverTimestamp
} from "firebase/firestore";

const isLocalhost = Boolean(window.location.hostname === 'localhost' ||
// [::1] is the IPv6 localhost address.
window.location.hostname === '[::1]' ||
// 127.0.0.0/8 are considered localhost for IPv4.
window.location.hostname.match(/^127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/) ||
window.location.hostname.includes('ngrok'));

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAtxNnZ8izyGVoKGtsBtmkGq7XeaGcd0b8",
  authDomain: "broca-65f11.firebaseapp.com",
  projectId: "broca-65f11",
  storageBucket: "broca-65f11.appspot.com",
  messagingSenderId: "65929405806",
  appId: "1:65929405806:web:36cb372ef029f858344d7f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
const db = getFirestore(app);

if (isLocalhost) {
    console.log('====================================');
    console.log('🔥 Firebase running on localhost');
    console.log('====================================');
    connectFirestoreEmulator(db, "localhost", 8080); //
}

class DataService {



    async readUserText (params) {
        this.event = ""

        const { userId } = params
        // if (!userId) return []
        
        // const userText = await getDoc(collection(db, "line", userId, 'text'), where() );
        
        // if (userText.exists) return userText.data()
        // // return {}

        const q = query(collection(db, "line", userId, 'text'), orderBy('updated', 'asc'), limitToLast(1)); // limitToLast(1)

        const results = []

        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
            // doc.data() is never undefined for query doc snapshots
            console.log(doc.id, " => ", results.push(doc.data()));
            console.log(doc.id);
            results.push({
                id: doc.id,
                
                ...doc.data()
            })
        });

        // const querySnapshot = await getDocs(collection(db, "activities"));
        // querySnapshot.forEach((doc) => {
        //     console.log(`${doc.id} => ${doc.data()}`);
        // });

        return results



    }



    async getGroups () {
        this.data = ""
        const q = query(collection(db, "groups"));
        const results = []
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
            
            results.push(doc.data())
        });
        return results

    }

    async updateGroup(params) {

        this.result = ""
        const { groupId, updates } = params

        const groupRef = doc(db, "groups", groupId);

        // Set the "capital" field of the city 'DC'
        await updateDoc(groupRef, updates)
        .then( _ => {
            console.log('ok');
        });

    }

    async getGroupIdOf (params) {
        const { userId } = params
        const userRef = doc(db, "users", userId)
        this.groupId = faker.datatype.uuid()
        return this.groupId
    }

    async addActivity(params) {
        console.log('params', params);
        const { id, profile } = params
        this.simpleData = ""
        try {
            if (id) {
                updateDoc(doc(db, "events", id), {
                    ...params,
                    updated: serverTimestamp()
                })
                    .then(_ => {
                        // console.log("Updated Document with ID: ", docRef.id);
                    })

            
                return params.id
            }

            const docRef = doc(collection(db, "events"))

            await setDoc(docRef, {
                    ...params,
                    created: serverTimestamp(),
                    updated: serverTimestamp()
                }, {
                    merge: true
                }).then(async _ => {
                // const userEventsRef = doc(db, "userEvents", profile.userId,  docRef.id)
                const {
                    basicInfo,
                    ...others
                } = params

                const eventParams = {
                    basicInfo
                }

                await updateDoc(doc(db, "userEvents", profile.userId), {
                        [docRef.id]: eventParams
                    })
                    .catch(e => {
                        console.log(e);
                        setDoc(doc(db, "userEvents", profile.userId), {
                            [docRef.id]: eventParams
                        }, {
                            merge: true
                        })
                    })

                return docRef.id
            });

            // console.log("Document written with ID: ", docRef.id);
            
        } catch (e) {
            console.error("Error adding document: ", e);
        }    
        return undefined
        }

    async readActivity (params) {
        this.activity = ""

        const { profile } = params
        
        if (!profile) return []
        const q = query(collection(db, "events"), where("profile.userId", "==", profile.userId), orderBy('updated', 'desc'), limit(20));

        const results = []

        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
            // doc.data() is never undefined for query doc snapshots
            // console.log(doc.id, " => ", results.push(doc.data()));
            // console.log(doc.id);
            results.push({
                id: doc.id,
                ...doc.data()
            })
        });

        // const querySnapshot = await getDocs(collection(db, "activities"));
        // querySnapshot.forEach((doc) => {
        //     console.log(`${doc.id} => ${doc.data()}`);
        // });

        return results
    }

    async readEvent (params) {
        this.event = ""

        const { eventId } = params
        if (!eventId) return []
        
        const event = await getDoc(doc(db, "events", eventId));
        
        if (event.exists) return event.data()
        return {}
    }

    async deleteEvent( params ) {
        this.event = ""
        const { userId, eventId } = params
        if (!eventId) return []
        
        await deleteDoc(doc(db, "events", eventId));
        await updateDoc(doc(db, "userEvents", userId), {
            [eventId]: deleteField()
        })

        
        // if (deletedEvent.exists) return deletedEvent.data()
        return {}
    }

    async readUserProfile(params) {
        this.events = ""
        const { userId } = params
        
        const profile = await getDoc(doc(db, "users", userId));
        
        if (profile.exists) return profile.data()
        return {}
        
    }

    async readGroupInfo(params) {
        this.info = ""
        const { groupId } = params

        const groupInfo = await getDoc(doc(db, "groups", groupId));

        if (groupInfo.exists) {


            // console.log('====================================');
            // console.log(groupId === "C6766f8fa9ea006a988e7e9f0dc056fc2");
            // console.log('====================================');
            const q = query(collection(db, "groups", groupId, "users"),);

            const usersCount = await getCountFromServer(q);
            // console.log('====================================');
            // console.log(usersCount.data().count);
            // console.log('====================================');
            return ({...groupInfo.data(), usersCount: usersCount.data().count})
        }
        return {}
        
    }

    async updateUserProfile(params) {

        this.data = ""

        const { userId } = params

        const userRef = doc(collection(db, "users"), userId)
        await updateDoc(userRef, params)
        .then(_ =>   true)
        .catch(e => {
            console.log(e);
            setDoc(userRef,  params, { merge: true })
            .then(_ =>  true)
        })
}

    async readUserEvents(params) {
        this.events = ""
        const { userId } = params
        
        const q = query(collection(db, "events"), where("profile.userId", "==", userId), limit(10));

        const results = []

        const eventsCount = await getCountFromServer(q);
        return eventsCount.data()
    }


    async generateDownloadRequestId(params) {
        console.log('params', params);
        // const { eventId } = params
        this.simpleData = ""
        try {
            
            const docRef = doc(collection(db, "downloadrequests"))

            await setDoc(docRef, {
                        ...params,
                        created: serverTimestamp()                        
                    }, {
                    merge: true
                })
                            

            console.log("Document written with ID: ", docRef.id);
            return docRef.id
            
        } catch (e) {
            console.error("Error adding download request: ", e);
        }    
        return undefined
    }


    async getFileEvent(params) {

        this.fileUrl = ""

        const { id } = params
        
        const downloadrequest = await getDoc(doc(db, "downloadrequests", id));
        
        
        if (downloadrequest.exists) {
            const { eventId } = downloadrequest.data()
            return this.readEvent({ eventId})
            
        }
        return undefined
        
    }

}
export default DataService