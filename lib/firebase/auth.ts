import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    GoogleAuthProvider,
    signOut as firebaseSignOut,
    updateProfile,
    User,
} from "firebase/auth";
import { auth, db } from "./config";
import { UserData, GameHistory } from "./types";
import {
    doc,
    setDoc,
    getDoc,
    updateDoc,
    collection,
    query,
    where,
    orderBy,
    limit,
    getDocs,
    addDoc,
} from "firebase/firestore";

const STARTING_CHIPS = 500;

export const signUpWithEmail = async (
    email: string,
    password: string,
    name: string
): Promise<User> => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    await updateProfile(user, {
        displayName: name,
    });

    await createUserDocument(user, name);

    return user;
};

export const signInWithEmail = async (email: string, password: string): Promise<User> => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    return user;
};

export const signInWithGoogle = async (): Promise<User> => {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const user = userCredential.user;

    const userDoc = await getDoc(doc(db, "users", user.uid));
    if (!userDoc.exists()) {
        await createUserDocument(user, user.displayName || "Player");
    }

    return user;
};

export const signOut = async (): Promise<void> => {
    await firebaseSignOut(auth);
};

export const getCurrentUser = (): User | null => {
    return auth.currentUser;
};

export const createUserDocument = async (user: User, name: string): Promise<void> => {
    const userRef = doc(db, "users", user.uid);

    const userData: UserData = {
        uid: user.uid,
        email: user.email || "",
        displayName: name,
        chips: STARTING_CHIPS,
        createdAt: Date.now(),
        lastLogin: Date.now(),
        photoURL: user.photoURL,
    };

    await setDoc(userRef, userData);
};

export const updateUserDocument = async (
    uid: string,
    data: Partial<UserData>
): Promise<void> => {
    const userRef = doc(db, "users", uid);
    await setDoc(userRef, data, { merge: true });
};

export const getUserData = async (uid: string): Promise<UserData | null> => {
    const userRef = doc(db, "users", uid);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
        return userDoc.data() as UserData;
    }
    return null;
};

export const addChipsToUser = async (uid: string, amount: number): Promise<void> => {
    const userRef = doc(db, "users", uid);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
        const currentChips = userDoc.data().chips || 0;
        await updateUserDocument(uid, {
            chips: currentChips + amount,
        });
    }
};

export const addGameToHistory = async (gameData: Omit<GameHistory, "id">): Promise<void> => {
    const historyRef = collection(db, "gameHistory");
    await addDoc(historyRef, gameData);
};

export const getGameHistory = async (uid: string, limitCount: number = 20): Promise<GameHistory[]> => {
    const historyRef = collection(db, "gameHistory");
    const q = query(
        historyRef,
        where("uid", "==", uid),
        orderBy("timestamp", "desc"),
        limit(limitCount)
    );

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    })) as GameHistory[];
};