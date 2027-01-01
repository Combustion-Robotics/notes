import { useEffect, useRef, useState } from 'react'
import { useLocalSearchParams } from 'expo-router'
import { Wrapper } from '@/components/layout'
import { GalleryView } from '@/screens/gallery'
import { MarkdownControls } from '@/screens/notes'
import { AddPassword, Categories, UpdatePassword } from '@/screens/modals'
import { BottomBar, Header, ListEditor, NoteEditor } from '@/screens/editor'
import { useBottomSheet, useNotes } from '@/hooks'
import { getDate } from '@/utils'
import { DEFAULT_LIST, DEFAULT_NOTE_CATEGORIES } from '@/constants'

export default function EditNote() {
    const { slug } = useLocalSearchParams()
    const { getNote, updateNote } = useNotes()

    const isFirstRender = useRef(true)
    const pendingSave = useRef(null)
    const [savedNote] = useState(() => getNote(slug))

    const [title, setTitle] = useState(savedNote.title ?? '')
    const [note, setNote] = useState(savedNote.note ?? '')
    const [categories, setCategories] = useState(savedNote.categories ?? DEFAULT_NOTE_CATEGORIES)
    const [images, setImages] = useState(savedNote.images ?? [])
    const [list, setList] = useState(savedNote.list ?? DEFAULT_LIST)

    const [createdAt] = useState(() => savedNote.createdAt ?? Date.now())
    const updatedAt = savedNote.updatedAt ?? ''

    const [password, setPassword] = useState(savedNote.password ?? '')
    const [biometrics, setBiometrics] = useState(savedNote.biometrics ?? false)

    const [action, setAction] = useState('')
    const [isEditing, setIsEditing] = useState(true)
    const [showEditor, setShowEditor] = useState(true)
    const [galleryIndex, setGalleryIndex] = useState('')

    const onRunAction = (action) => setAction(action)
    const onEditMarkdown = () => setIsEditing(!isEditing)

    const {
        ref: categoriesBottomRef,
        onOpen: onOpenCategories,
        onClose: onCloseCategories
    } = useBottomSheet()

    const {
        ref: passwordBottomRef,
        onOpen: onOpenPassword,
        onClose: onClosePassword
    } = useBottomSheet()

    const {
        ref: updatePasswordBottomRef,
        onOpen: onOpenUpdatePassword,
        onClose: onCloseUpdatePassword
    } = useBottomSheet()

    useEffect(() => {
        // Opening a note is not a change
        if (isFirstRender.current) {
            isFirstRender.current = false
            return
        }

        const save = () => {
            if (!pendingSave.current) return
            pendingSave.current = null

            const newData = {
                id: slug,
                title: title.trim(),
                note: note.trim(),
                categories,
                images,
                list,
                password: password,
                biometrics,
                createdAt
            }

            updateNote({
                ...newData,
                updatedAt: getDate()
            })
        }

        pendingSave.current = save
        const timer = setTimeout(save, 500)

        return () => clearTimeout(timer)
    }, [
        title,
        note,
        categories,
        images,
        list,
        password,
        biometrics
    ])

    // Save the last edit when leaving before the timer ends
    useEffect(() => () => pendingSave.current?.(), [])

    return (
        <>
            <Wrapper keyboard={showEditor}>
                <Header
                    title={title}
                    setTitle={setTitle}
                    createdAt={createdAt}
                    updatedAt={updatedAt}
                    categories={categories}
                    setCategories={setCategories}
                    onOpenCategories={onOpenCategories}
                />

                {showEditor ? (
                    <NoteEditor
                        value={note}
                        setValue={setNote}
                        action={action}
                        setAction={setAction}
                        images={images}
                        setImages={setImages}
                        onGallery={setGalleryIndex}
                        isEditing={isEditing}
                    />
                ) : (
                    <ListEditor
                        list={list}
                        setList={setList}
                    />
                )}
            </Wrapper>

            {showEditor && (
                <MarkdownControls
                    isEditing={isEditing}
                    onRunAction={onRunAction}
                    onEditMarkdown={onEditMarkdown}
                />
            )}

            <BottomBar
                list={list}
                setList={setList}
                images={images}
                setImages={setImages}
                showEditor={showEditor}
                setShowEditor={setShowEditor}
                hasPassword={password}
                onOpenPassword={password
                    ? onOpenUpdatePassword
                    : onOpenPassword}
            />

            <Categories
                ref={categoriesBottomRef}
                categories={categories}
                setCategories={setCategories}
                onClose={onCloseCategories}
            />
            <AddPassword
                ref={passwordBottomRef}
                onClose={onClosePassword}
                password={password}
                setPassword={setPassword}
                biometrics={biometrics}
                setBiometrics={setBiometrics}
            />
            <UpdatePassword
                ref={updatePasswordBottomRef}
                onClose={onCloseUpdatePassword}
                password={password}
                setPassword={setPassword}
                biometrics={biometrics}
                setBiometrics={setBiometrics}
            />
            <GalleryView
                images={images}
                index={galleryIndex}
                visible={galleryIndex !== ''}
                onClose={() => setGalleryIndex('')}
            />
        </>
    )
}
