const cl = console.log;
const spinner = document.getElementById('spinner');

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const POST_URL = `${BASE_URL}/posts`;

const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');

const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000,
    });
}


// Create Cards
function createPostCards(arr) {
    const postContainer = document.getElementById('postContainer');

    let result = '';
    arr.forEach(post => {
        result += `
        <div class="col-md-3 mb-3" id="${post.id}">
            <div class="card h-100 ">
                <div class="card-header">
                    <h3 title="${post.title}"> ${post.title} </h3>
                </div>

                <div class="card-body">
                    <p> ${post.body} </p>
                </div>

                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onEdit(this)"                      
                        class="btn btn-sm btn-outline-primary">
                        Edit
                    </button>

                    <button onclick="onRemove(this)"                       
                        class="btn btn-sm btn-outline-danger">
                        Remove
                    </button>
                </div>
            </div>
        </div>`;
    });
    postContainer.innerHTML = result;
}

// GET POSTS
function fetchPosts() {
    spinner.classList.remove('d-none');
    let xhr = new XMLHttpRequest();
    xhr.open('GET', POST_URL, true);
    xhr.send();
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let data = JSON.parse(xhr.response);
            createPostCards(data.reverse());
        } else {
            snackbar('Something went wrong','error');
        }
        spinner.classList.add('d-none');
    };

    xhr.onerror = function () {
        spinner.classList.add('d-none');
        snackbar('Network Error','error');
    };
}

fetchPosts();

function onPostSubmit(e) {
    e.preventDefault();

    let POST_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value
    };

    let xhr = new XMLHttpRequest();
    xhr.open('POST', POST_URL);
    xhr.setRequestHeader('Content-Type','application/json');
    xhr.send(JSON.stringify(POST_OBJ));
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {

            let res = JSON.parse(xhr.response);
            let col = document.createElement('div');
            col.className = 'col-md-3 mb-3';
            col.id = res.id;

            col.innerHTML = `
                <div class="card h-100">
                    <div class="card-header">
                        <h3 title="${POST_OBJ.title}"> ${POST_OBJ.title} </h3>
                    </div>

                    <div class="card-body">
                        <p> ${POST_OBJ.body}</p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)"                           
                            class="btn btn-sm btn-outline-primary">
                            Edit
                        </button>

                        <button onclick="onRemove(this)"                          
                            class="btn btn-sm btn-outline-danger">
                            Remove
                        </button>
                    </div>
                </div>`;

            document.getElementById('postContainer').prepend(col);
            postForm.reset();
            snackbar('Post Added Successfully','success');
        }
    };
}


function onEdit(ele) {
    let EDIT_ID = ele.closest('.col-md-3').id;
    localStorage.setItem('EDIT_ID', EDIT_ID);

    let EDIT_URL =`${POST_URL}/${EDIT_ID}`;
    let xhr = new XMLHttpRequest();
    xhr.open('GET', EDIT_URL);
    xhr.send();
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {

            let res = JSON.parse(xhr.response);
            titleControl.value = res.title;
            bodyControl.value = res.body;
            userIdControl.value = res.userId;
            addPostBtn.classList.add('d-none');
            updatePostBtn.classList.remove('d-none');
        }
    };
}

function onPostUpdate() {
    let UPDATE_ID = localStorage.getItem('EDIT_ID');
    let UPDATE_URL =`${POST_URL}/${UPDATE_ID}`;

    let UPDATE_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value
    };
    spinner.classList.remove('d-none');

    let xhr = new XMLHttpRequest();
    xhr.open('PATCH', UPDATE_URL);
    xhr.setRequestHeader('Content-Type','application/json');
    xhr.send(JSON.stringify(UPDATE_OBJ));

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {

            let card = document.getElementById(UPDATE_ID);
            card.querySelector('.card-header h3').innerText = UPDATE_OBJ.title;
            card.querySelector('.card-body p').innerText = UPDATE_OBJ.body;
            postForm.reset();

            addPostBtn.classList.remove('d-none');
            updatePostBtn.classList.add('d-none');
            snackbar('Post Updated Successfully','success');
        } else {
            snackbar('Something went wrong','error');
        }
        spinner.classList.add('d-none');
    };
}


function onRemove(ele) {
    let REMOVE_ID = ele.closest('.col-md-3').id;

    Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to remove this post?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Remove',
        cancelButtonText:'Cancel'
    }).then(result => {
		
        if (result.isConfirmed) {
            spinner.classList.remove('d-none');
            let REMOVE_URL =`${POST_URL}/${REMOVE_ID}`;

            let xhr = new XMLHttpRequest();
            xhr.open('DELETE', REMOVE_URL);
            xhr.send();
			
            xhr.onload = function () {
                if (xhr.status >= 200 && xhr.status <= 299) {

                    ele.closest('.col-md-3').remove();
                    snackbar('Post Removed Successfully','success');
                } else {
                    snackbar('Something went wrong','error');
                }
                spinner.classList.add('d-none');
            };
            xhr.onerror = function () {
                spinner.classList.add('d-none');
                snackbar('Network Error','error');
            };
        }
    });
}

postForm.addEventListener('submit',onPostSubmit);
updatePostBtn.addEventListener('click',onPostUpdate);